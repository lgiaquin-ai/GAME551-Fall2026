import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { portfolio } from '../content.js';
import { SCENES } from '../scenes.js';
import { projectiveMatrix,mesaClock,mesaDaylight,directMediaURL,nextLamp } from '../lib.js';

test('CRT projection maps all four corners of the animated room',()=>{
  for(const scene of Object.values(SCENES)){
    const target=scene.crt,m=projectiveMatrix(640,480,target);
    [[0,0],[640,0],[640,480],[0,480]].forEach(([x,y],i)=>{
      const w=m[3]*x+m[7]*y+m[15];
      const u=(m[0]*x+m[4]*y+m[12])/w,v=(m[1]*x+m[5]*y+m[13])/w;
      assert.ok(Math.abs(u-target[i][0])<1e-6);assert.ok(Math.abs(v-target[i][1])<1e-6);
    });
  }
});
test('clock displays Mesa time across a UTC date boundary',()=>{
  assert.equal(mesaClock(new Date('2026-12-08T01:30:00Z')),'6:30 PM');
  assert.equal(mesaClock(new Date('2026-07-08T01:30:00Z')),'6:30 PM');
});
test('Mesa daylight follows the seasonal sunrise and sunset on each local calendar date', () => {
  const summer = mesaDaylight(new Date('2026-06-21T19:00:00Z'));
  const winter = mesaDaylight(new Date('2026-12-10T19:00:00Z'));
  assert.equal(summer.night, false);
  assert.equal(winter.night, false);
  assert.ok(summer.sunset - summer.sunrise > 14 * 3600 * 1000);
  assert.ok(winter.sunset - winter.sunrise < 11 * 3600 * 1000);
  for (const { sunrise, sunset } of [summer, winter]) {
    assert.equal(mesaDaylight(new Date(sunrise.getTime() - 1)).night, true);
    assert.equal(mesaDaylight(sunrise).night, false);
    assert.equal(mesaDaylight(new Date(sunset.getTime() - 1)).night, false);
    assert.equal(mesaDaylight(sunset).night, true);
  }
  assert.equal(mesaDaylight(new Date('2026-12-11T00:00:00Z')).night, false);
  assert.equal(mesaDaylight(new Date('2026-12-11T01:00:00Z')).night, true);
});
test('Dropbox links become inline media URLs while preserving the access key',()=>{
  const link=directMediaURL('https://www.dropbox.com/scl/fi/abc/movie.mp4?rlkey=test-key&st=tracking&dl=0');
  const parsed=new URL(link);assert.equal(parsed.searchParams.get('raw'),'1');assert.equal(parsed.searchParams.get('rlkey'),'test-key');assert.equal(parsed.searchParams.has('dl'),false);assert.equal(parsed.searchParams.has('st'),false);
  assert.equal(directMediaURL('javascript:alert(1)'),null);
});
test('every tape has a distinct selectable slot and the blank label stays blank',()=>{
  assert.equal(portfolio.films.length,10);assert.equal(new Set(portfolio.films.map(f=>f.id)).size,10);
  assert.equal(portfolio.films.at(-1).title,'');assert.equal(portfolio.films.at(-1).accessibleTitle,'Blank tape');
  const ready=portfolio.films.filter(f=>f.videoSrc);assert.equal(new Set(ready.map(f=>f.videoSrc)).size,ready.length);
  assert.ok(!portfolio.films.some(f=>f.title.includes('Quiet Place')));
});
test('lamp starts on and each click alternates between on and dim',()=>{
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="world" data-lamp="on"/);
  assert.equal(nextLamp('on'), 'dim');
  assert.equal(nextLamp('dim'), 'on');
  assert.equal(nextLamp('invalid'), 'on');
});
test('filmography credits have descriptions and separate dates',()=>{
  for (const credit of portfolio.filmography) {
    assert.ok(credit.title, 'A filmography credit needs its title');
    assert.ok(credit.format || credit.status, credit.title);
    assert.ok(credit.status || Number.isInteger(credit.year), credit.title);
    assert.equal(credit.tapeId, undefined, credit.title);
  }
});
test('entry page and local asset references resolve in the distributable folder',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  for(const [,relative]of html.matchAll(/(?:src|href)="((?:assets\/|\.\/)[^"]+)"/g)){
    if(relative==='./')continue;assert.ok(existsSync(fileURLToPath(new URL('../'+relative,import.meta.url))),relative);
  }
  for(const filename of ['room-loop.mp4','room-loop-night.mp4','crt-short-v2.mp4','room-day.m4a','room-night.m4a'])assert.ok(existsSync(new URL('../assets/media/'+filename,import.meta.url)));
  for (const film of portfolio.films) {
    for (const source of [film.crtSrc, film.videoSrc]) {
      if (source?.startsWith('assets/')) assert.ok(existsSync(new URL('../' + source, import.meta.url)), film.title);
    }
  }
  if (portfolio.music.audioSrc?.startsWith('assets/')) {
    assert.ok(existsSync(new URL('../' + portfolio.music.audioSrc, import.meta.url)), portfolio.music.title);
  }
  if (portfolio.reel?.startsWith('assets/')) {
    assert.ok(existsSync(new URL('../' + portfolio.reel, import.meta.url)), portfolio.reelTitle);
  }
  for (const photo of portfolio.photographs) {
    assert.ok(photo.alt, photo.src);
    if (photo.src.startsWith('assets/')) {
      assert.ok(existsSync(new URL('../' + photo.src, import.meta.url)), photo.src);
    }
  }
  for(const filename of ['boot.js','portable.js','scenes.js'])assert.ok(existsSync(new URL('../'+filename,import.meta.url)),filename);
  for(const scene of Object.values(SCENES))assert.ok(existsSync(new URL('../'+scene.artwork,import.meta.url)),scene.artwork);
});
test('the portable entry parses as a classic script without module loading',()=>{
  assert.doesNotThrow(()=>new Script(readFileSync(new URL('../portable.js',import.meta.url),'utf8')));
});
test('the installation is one project with four distinct playable media chapters',()=>{
  assert.equal(portfolio.immersiveProjects.length,1);
  const project=portfolio.immersiveProjects[0];
  assert.equal(project.title,'To Age is To Transform');
  assert.deepEqual(project.chapters.map(c=>c.id),['film','tape','digital','ai']);
  assert.equal(new Set(project.chapters.map(c=>c.videoSrc)).size,4);
  for(const chapter of project.chapters)assert.ok(existsSync(new URL('../'+chapter.videoSrc,import.meta.url)),chapter.title);
});
