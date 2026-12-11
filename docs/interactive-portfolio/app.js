import { portfolio } from './content.js';
import { SCENES } from './scenes.js';
import { cssMatrix, mesaClock, mesaDaylight, directMediaURL, nextLamp, filmTitle, formatTime } from './lib.js';

const $ = id => document.getElementById(id);
const dayRoom = $('room-video'), nightRoom = $('room-night-video');
const crt = $('crt-video'), ambience = $('room-audio');
const crtVolume = $('crt-volume');
const roomVolume = $('room-volume');
const reelVideo = $('reel-video');
const reelSource = directMediaURL(portfolio.reel);
const turntableAudio = $('turntable-audio'), turntableStatus = $('turntable-status');
const turntableSource = directMediaURL(portfolio.music.audioSrc);
const world = $('world'), frame = $('room-frame');
const daylightPanel = $('daylight-panel');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const viewDialogs = { work: 'filmography-dialog', about: 'about-dialog', contact: 'contact-dialog' };
const navButtons = [...document.querySelectorAll('.portfolio-nav button[data-view]')];
const homeButton = $('home-view');
const zoomDuration = 620;
const state = { roomSound: true, lamp: 'on', night: false, film: null, screeningTape: false, crtListening: false, selection: 0, musicPlaying: false, projectPlaying: false, gallery: 0 };
let room = dayRoom, pendingRoom;
let audioSource = 'day', audioRevision = 0, toastTimer, hoverTimer;
let lastCrtVolume = crtVolume.value;
let activeView = 'home', zoomTimer, viewTrigger;
let initialFullscreen = true;
let fullscreenRequest, dialogRequest = 0;
frame.style.setProperty('--camera-duration', `${zoomDuration}ms`);

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function announce(message, duration = 3500) {
  $('room-toast').textContent = message; $('room-toast').hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('room-toast').hidden = true; }, duration);
}
async function openDialog(id) {
  if (viewDialogs[activeView] !== id) resetRoomView();
  closeDialogs();
  const request = dialogRequest;
  const startupFullscreen = enterInitialFullscreen();
  // Open the modal above the fullscreen element once the browser has switched modes.
  if (startupFullscreen) await startupFullscreen;
  if (request !== dialogRequest) return;
  const dialog = $(id);
  dialog.showModal();
  if (viewDialogs[activeView] === id) dialog.scrollTop = 0;
  return dialog;
}
function closeDialogs() {
  dialogRequest++;
  closeDaylight();
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
}

function closeDaylight(restoreFocus = false) {
  if (daylightPanel.hidden) return;
  daylightPanel.hidden = true;
  const trigger = document.querySelector('[data-action="daylight"]');
  trigger?.setAttribute('aria-expanded', 'false');
  if (restoreFocus) trigger?.focus({ preventScroll: true });
}

function toggleDaylight(event) {
  if (!daylightPanel.hidden) {
    closeDaylight();
    return;
  }
  daylightPanel.hidden = false;
  event.currentTarget.setAttribute('aria-expanded', 'true');
  $('hover-label').hidden = true;
  $('close-daylight').focus({ preventScroll: true });
}

function setRoomView(view) {
  activeView = view;
  const closeUp = view === 'work' || view === 'about';
  frame.dataset.focus = closeUp ? view : 'wide';
  world.inert = closeUp;
  $('hover-label').hidden = true;
  for (const button of navButtons) {
    if (button.dataset.view === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
}

function resetRoomView(restoreFocus = false) {
  clearTimeout(zoomTimer);
  zoomTimer = undefined;
  if (activeView === 'home') return;
  const previousButton = navButtons.find(button => button.dataset.view === activeView);
  setRoomView('home');
  if (restoreFocus) {
    const source = viewTrigger?.isConnected && !viewTrigger.closest('dialog:not([open])')
      ? viewTrigger : previousButton;
    source?.focus({ preventScroll: true });
  }
  viewTrigger = undefined;
}

function showRoomView(view, trigger = document.activeElement) {
  if (view === 'home') {
    resetRoomView();
    closeDialogs();
    return;
  }
  if (view === activeView) return;
  enterInitialFullscreen();
  clearTimeout(zoomTimer);
  zoomTimer = undefined;
  viewTrigger = trigger;
  setRoomView(view);
  closeDialogs();
  if (reducedMotion || view === 'contact') {
    openDialog(viewDialogs[view]);
    return;
  }
  zoomTimer = setTimeout(() => {
    zoomTimer = undefined;
    openDialog(viewDialogs[view]);
  }, zoomDuration);
}

function updateFullscreenButton() {
  const fullscreen = Boolean(document.fullscreenElement);
  const label = fullscreen ? 'Exit fullscreen' : 'Enter fullscreen';
  homeButton.setAttribute('aria-pressed', String(fullscreen));
  homeButton.setAttribute('aria-label', `Home · ${label}`);
  homeButton.title = label;
}

function toggleFullscreen(quiet = false) {
  if (!quiet) initialFullscreen = false;
  if (fullscreenRequest) return fullscreenRequest;
  homeButton.setAttribute('aria-busy', 'true');
  fullscreenRequest = (async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      initialFullscreen = false;
    } catch {
      if (!quiet) announce('Fullscreen is unavailable in this view.');
    }
  })().finally(() => {
    fullscreenRequest = undefined;
    homeButton.removeAttribute('aria-busy');
    updateFullscreenButton();
  });
  return fullscreenRequest;
}

function enterInitialFullscreen() {
  if (fullscreenRequest) return fullscreenRequest;
  if (!initialFullscreen || document.fullscreenEnabled === false || navigator.userActivation?.isActive === false) return;
  if (document.fullscreenElement) {
    initialFullscreen = false;
    return;
  }
  if (document.documentElement.requestFullscreen) return toggleFullscreen(true);
}

document.addEventListener('fullscreenchange', updateFullscreenButton);
updateFullscreenButton();
frame.addEventListener('click', event => {
  if (!event.target.closest('#daylight-panel, [data-action="daylight"]')) closeDaylight();
  if (!event.target.closest('#home-view, [data-action="imdb"]')) enterInitialFullscreen();
});
$('close-daylight').addEventListener('click', () => closeDaylight(true));

for (const button of navButtons) {
  button.addEventListener('click', () => {
    showRoomView(button.dataset.view, button);
    if (button === homeButton) toggleFullscreen();
  });
}
$('wordmark').addEventListener('click', event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showRoomView('home');
  enterInitialFullscreen();
});
for (const [view, id] of Object.entries(viewDialogs)) {
  const dialog = $(id);
  dialog.addEventListener('close', () => {
    if (activeView === view && !dialog.open) resetRoomView(true);
  });
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  closeDaylight(true);
  if (zoomTimer !== undefined) resetRoomView(true);
});
document.querySelectorAll('.close-dialog').forEach(button => button.addEventListener('click', () => button.closest('dialog')?.close()));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { dialog.querySelectorAll('video').forEach(video => video.pause()); });
});

function updateScale() {
  const width = frame.clientWidth;
  const height = frame.clientHeight;
  const widthScale = width / 1920;
  const heightScale = height / 1080;
  const fitted = Math.min(widthScale, heightScale);
  const covered = Math.max(widthScale, heightScale);
  // Permit a little more vertical crop when desktop browser controls shorten a widescreen window.
  const cropLimit = width >= 1024 && widthScale > heightScale ? 1.22 : 1.12;
  const cover = covered <= fitted * cropLimit;
  const scale = cover ? covered : fitted;
  const tapeBottom = Math.max(...SCENES.day.tapes.map(([, y]) => y));
  const centeredTapeBottom = height / 2 + (tapeBottom - 540) * scale;
  const sceneRise = cover ? Math.max(0, centeredTapeBottom + 8 - height) : 0;
  frame.dataset.fit = cover ? 'cover' : 'contain';
  frame.style.setProperty('--scene-width', `${1920 * scale}px`);
  frame.style.setProperty('--scene-height', `${1080 * scale}px`);
  frame.style.setProperty('--scene-rise', `${sceneRise}px`);
  world.style.setProperty('--scene-scale', scale);
}
new ResizeObserver(updateScale).observe(frame); updateScale();
function alignCrt(scene) {
  $('crt-surface').style.transform = cssMatrix(640, 480, scene.crt);
  $('crt-glass').style.clipPath = `path("${scene.crtGlass.replace(/\s+/g, ' ')}")`;
  $('crt-glass-edge').setAttribute('d', scene.crtGlass);
}
function alignRoom(scene) {
  alignCrt(scene);
  $('tape-stack').style.transform=cssMatrix(640,900,scene.tapes);
  $('desk-clock').style.transform=cssMatrix(180,66,scene.clock);
  $('record-rim').setAttribute('transform', scene.record.rim);
  $('record-sprite').setAttribute('transform', scene.record.texture);
  $('tonearm-path').setAttribute('d', scene.record.tonearm);
}
alignRoom(SCENES.day);
world.classList.add('is-calibrated');

async function openReel() {
  const dialog = await openDialog('reel-dialog');
  if (!dialog?.open || !reelSource) return;
  $('reel-title').textContent = portfolio.reelTitle || 'Cinematography reel';
  const intro = $('reel-intro');
  intro.textContent = portfolio.reelIntro || '';
  intro.hidden = !portfolio.reelIntro;
  $('reel-status').hidden = true;
  reelVideo.hidden = false;
  if (!reelVideo.hasAttribute('src') || reelVideo.error) {
    reelVideo.muted = false;
    reelVideo.volume = .5;
    reelVideo.src = reelSource;
  }
  reelVideo.play().catch(error => {
    if (!dialog.open || error.name === 'AbortError') return;
    $('reel-status').textContent = error.name === 'NotAllowedError'
      ? 'Press Play to watch the reel.'
      : 'The reel could not play.';
    $('reel-status').hidden = false;
  });
}

const actions = {
  imdb: () => window.open(portfolio.imdb, '_blank', 'noopener,noreferrer'),
  films: () => openDialog('films-dialog'),
  filmography: event => showRoomView('work', event?.currentTarget),
  about: event => showRoomView('about', event?.currentTarget),
  reel: openReel,
  immersive: () => { showImmersiveProject(0); openDialog('immersive-dialog'); },
  gallery: () => {
    state.gallery = 0;
    renderGallery();
    openDialog('gallery-dialog');
  },
  lamp: () => { setLamp(nextLamp(state.lamp)); announce(`Lamp ${state.lamp.toUpperCase()}`); },
  music: () => toggleMusic(),
  daylight: toggleDaylight
};
const hotspots = [
  ['imdb','IMDb · I’m filmin’ here!',18,139,250,151],
  ['films','CRT television · choose a film',1253,482,344,238],
  ['filmography','Filmography · open the scroll',914,608,145,108],
  ['about','About Louis Anthony Giaquinto · shirt',616,389,167,247],
  ['reel','Editing monitor · Open cinematography reel',786,387,246,187],
  ['immersive','Immersive Design Projects',1489,48,366,444],
  ['lamp','Lamp · ON',501,407,100,180],
  ['music',`Turntable · ${portfolio.music.title} by ${portfolio.music.artist}`,1546,649,296,95],
  ['daylight','Window · Mesa sunrise and sunset',1084,203,323,243],
  ['gallery','Film strips · Open image gallery',312,73,172,461]
];
function bindTooltip(node, label) {
  const show = () => { clearTimeout(hoverTimer); $('hover-label').textContent = typeof label === 'function' ? label() : label; $('hover-label').hidden = false; };
  const hide = () => { hoverTimer = setTimeout(() => { $('hover-label').hidden = true; }, 80); };
  node.addEventListener('pointerenter', show); node.addEventListener('pointerleave', hide); node.addEventListener('focus', show); node.addEventListener('blur', hide);
}
for (const [action, label, x,y,w,h] of hotspots) {
  const button = element('button', undefined, 'hotspot');
  button.dataset.action = action; button.setAttribute('aria-label',label);
  if (action === 'music') button.setAttribute('aria-pressed', 'false');
  if (action === 'daylight') {
    button.setAttribute('aria-controls', 'daylight-panel');
    button.setAttribute('aria-expanded', 'false');
  }
  Object.assign(button.style,{ left:`${x}px`,top:`${y}px`,width:`${w}px`,height:`${h}px` });
  button.addEventListener('click', actions[action]);
  bindTooltip(button, () => action === 'lamp' ? `Lamp · ${state.lamp.toUpperCase()} · click to change` : label);
  $('hotspots').append(button);
}
function setLamp(value) {
  if (value !== 'on' && value !== 'dim') return;
  state.lamp = value;
  world.dataset.lamp = value;
  const label = `Lamp · ${value.toUpperCase()}`;
  document.querySelector('[data-action="lamp"]').setAttribute('aria-label', `${label} · change brightness`);
  if (!$('hover-label').hidden) $('hover-label').textContent = `${label} · click to change`;
}

const offsets = [14,30,8,40,20,18,35,12,27,0], tilts=[-.6,.4,-.3,.7,-.5,.3,-.3,.5,-.4,0];
function filmSources(film) {
  return [...new Set([film.crtSrc, film.videoSrc].map(directMediaURL).filter(Boolean))];
}
function filmAvailability(film) {
  if (filmSources(film).length) return 'play in CRT';
  return film.linkUnavailable ? 'video file needed' : 'coming soon';
}
portfolio.films.forEach((film, index) => {
  const button = element('button', undefined, 'tape');
  button.dataset.film = film.id; button.setAttribute('aria-label',`${filmTitle(film)} · ${filmAvailability(film)}`); button.setAttribute('aria-pressed','false');
  const label=element('span', film.title, 'tape-label'); label.style.paddingLeft=`${15+offsets[index]}px`;label.style.transform=`rotate(${tilts[index]}deg)`;button.append(label);
  button.addEventListener('click', () => {
    button.classList.remove('loading');
    void button.offsetWidth;
    button.classList.add('loading');
    selectFilm(film);
  });
  bindTooltip(button,`${filmTitle(film)} · ${filmAvailability(film)}`);$('tape-stack').append(button);
  const listButton=element('button');listButton.dataset.ready=String(filmSources(film).length>0);listButton.append(element('span',filmTitle(film)),element('small',filmAvailability(film).toUpperCase()));
  listButton.addEventListener('click', () => {
    closeDialogs();
    selectFilm(film);
  });
  $('film-list').append(listButton);
});

for (const credit of portfolio.filmography) {
  const row = element('li', undefined, 'filmography-row');
  const details = element('div');
  details.append(element('h3', credit.title));
  const description = [credit.status, credit.role, credit.format].filter(Boolean).join(' · ');
  if (description) details.append(element('p', description, 'filmography-meta'));
  row.append(details);
  if (credit.year) {
    const year = element('time', String(credit.year), 'filmography-year');
    year.dateTime = String(credit.year);
    row.append(year);
  }
  $('filmography-list').append(row);
}

const { email, links } = portfolio.contact;
const emailHref = `mailto:${email}`;
$('about-email').textContent = email;
$('about-email').href = emailHref;
const contactLinks = [
  { label: 'Email', icon: 'email', href: emailHref, note: email },
  { label: 'IMDb', icon: 'imdb', href: portfolio.imdb, note: 'Film credits' },
  { label: 'Résumé', icon: 'resume', dialog: 'resume-dialog' },
  ...links
];
const contactMarks = { email: '✉', imdb: 'IMDb', resume: 'CV', linkedin: 'in', letterboxd: '' };
for (const link of contactLinks) {
  const card = element(link.dialog ? 'button' : link.href ? 'a' : 'div', undefined, 'contact-link');
  if (link.dialog) {
    const dialog = $(link.dialog);
    card.type = 'button';
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-controls', link.dialog);
    card.addEventListener('click', () => {
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    dialog.addEventListener('close', () => {
      if ($('contact-dialog').open) card.focus({ preventScroll: true });
    });
  } else if (link.href) {
    card.href = link.href;
    if (!link.href.startsWith('mailto:')) {
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
    }
  }
  const mark = element('span', contactMarks[link.icon], 'contact-mark');
  mark.dataset.icon = link.icon;
  mark.setAttribute('aria-hidden', 'true');
  const label = element('span', undefined, 'contact-link-label');
  label.append(element('strong', link.label));
  if (link.note || (!link.href && !link.dialog)) label.append(element('small', link.note || 'Coming soon'));
  card.append(mark, label);
  $('contact-links').append(card);
}

$('hints-button').addEventListener('click',()=>{const on=frame.dataset.hints!=='true';frame.dataset.hints=String(on);$('hints-button').setAttribute('aria-pressed',String(on));$('hints-button').textContent=on?'Hide hotspots':'Show hotspots';});
$('reel-films').addEventListener('click',()=>openDialog('films-dialog'));
reelVideo.addEventListener('play', () => {
  state.crtListening = false;
  applyCrtAudio();
  pauseMusic();
  applyRoomAudio();
});
reelVideo.addEventListener('playing', () => { $('reel-status').hidden = true; });
for (const event of ['pause', 'ended', 'volumechange']) reelVideo.addEventListener(event, applyRoomAudio);
$('watch-cartoon').addEventListener('click',()=>{closeDialogs();restoreCartoon(true);});

function updateClock(now = new Date()) {
  const time = mesaClock(now);
  $('desk-digits').textContent = time.replace(/\s?(AM|PM)/, '');
  $('desk-digits').setAttribute('aria-label', `Mesa, Arizona: ${time}`);
  const { sunrise, sunset, night } = mesaDaylight(now);
  for (const [id, date] of [['mesa-local-time', now], ['mesa-sunrise', sunrise], ['mesa-sunset', sunset]]) {
    const readout = $(id);
    readout.textContent = mesaClock(date);
    readout.dateTime = date.toISOString();
  }
  const period = night ? 'Nighttime' : 'Daytime';
  $('daylight-period').textContent = period;
  if (night !== state.night) {
    state.night = night;
    displayRoom(night);
  }
}

function syncAudio(force=false){
  if(!Number.isFinite(ambience.duration)||!Number.isFinite(room.currentTime))return;
  const target=room.currentTime%ambience.duration;
  if(force||Math.abs(ambience.currentTime-target)>.22){try{ambience.currentTime=target;}catch{}}
}
function applyRoomAudio() {
  const enabled = state.roomSound && !state.screeningTape;
  const audibleCRT = !crt.muted && !crt.paused && !crt.ended && crt.volume > 0;
  const audibleReel = !reelVideo.paused && !reelVideo.ended && !reelVideo.muted && reelVideo.volume > 0;
  const duck = audibleCRT || state.musicPlaying || state.projectPlaying || audibleReel ? .22 : 1;
  ambience.volume = Number(roomVolume.value) / 100 * duck;
  ambience.muted = !enabled;
  const sound = $('sound-button');
  const pausedForTape = state.roomSound && state.screeningTape;
  sound.setAttribute('aria-pressed', String(state.roomSound));
  sound.textContent = pausedForTape ? 'Room sound paused' : state.roomSound ? 'Room sound on' : 'Room sound off';
  sound.title = pausedForTape ? 'Room sound resumes after the tape' : '';
  if (!enabled) {
    ambience.pause();
    return;
  }
  syncAudio();
  if (ambience.paused) ambience.play().catch(() => {});
}

function applyCrtAudio() {
  const level = Number(crtVolume.value) / 100;
  const listening = state.crtListening && level > 0;
  crt.volume = level;
  crt.muted = !listening;
  $('crt-sound').textContent = listening ? 'Mute the TV' : 'Listen to the TV';
}
function setAudioTrack(night){
  const next=night?'night':'day';if(next===audioSource)return;audioSource=next;const revision=++audioRevision;
  ambience.pause();ambience.src=`assets/media/room-${next}.m4a`;ambience.load();
  ambience.addEventListener('loadedmetadata',()=>{if(revision!==audioRevision)return;syncAudio(true);applyRoomAudio();},{once:true});
}
function playRoom() {
  const video = room;
  video.play().catch(error => {
    if (video === room && error.name !== 'AbortError') $('media-retry').hidden = false;
  });
}

function displayRoom(night) {
  const next = night ? nightRoom : dayRoom;
  if (pendingRoom?.video === next) return;
  pendingRoom?.controller.abort();
  pendingRoom = null;
  if (next === room) return;

  const controller = new AbortController();
  const options = { once: true, signal: controller.signal };
  pendingRoom = { video: next, controller };
  function complete() {
    const previous = room;
    room = next;
    previousRoomTime = room.currentTime;
    previous.setAttribute('aria-hidden', 'true');
    previous.pause();
    room.setAttribute('aria-hidden', 'false');
    document.querySelector('.room-poster').setAttribute('aria-hidden', String(night));
    world.dataset.night = String(night);
    pendingRoom = null;
    controller.abort();
    playRoom();
    setAudioTrack(night);
    syncAudio(true);
  }
  function matchCurrentFrame(onReady) {
    // Both versions use the same 24 fps source frames and loop duration.
    const position = room.currentTime % next.duration;
    if (Math.abs(next.currentTime - position) > 1 / 48 || next.seeking) {
      next.addEventListener('seeked', onReady, options);
      next.currentTime = position;
    } else if (next.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      onReady();
    } else {
      next.addEventListener('loadeddata', onReady, options);
    }
  }
  function prepareFrame() {
    // Catch up once the requested clip has decoded its first matching frame.
    matchCurrentFrame(() => matchCurrentFrame(complete));
  }
  next.addEventListener('error', () => {
    pendingRoom = null;
    controller.abort();
    announce('The requested window view could not load.');
  }, options);
  if (next.readyState >= HTMLMediaElement.HAVE_METADATA) {
    prepareFrame();
  } else {
    next.preload = 'auto';
    next.addEventListener('loadedmetadata', prepareFrame, options);
    next.load();
  }
}

$('sound-button').addEventListener('click', () => {
  state.roomSound = !state.roomSound;
  applyRoomAudio();
});
// A click can start audio if the browser declined the play request on load.
document.addEventListener('click', event => {
  if (event.target.closest?.('.tape, #film-list button, #sound-button')) return;
  if (state.roomSound && !state.screeningTape && ambience.paused) applyRoomAudio();
}, { capture: true });
roomVolume.addEventListener('input', applyRoomAudio);
ambience.addEventListener('loadedmetadata',()=>syncAudio(true));
let previousRoomTime = 0;
for (const video of [dayRoom, nightRoom]) {
  video.addEventListener('seeked', () => { if (video === room) syncAudio(true); });
  video.addEventListener('timeupdate', () => {
    if (video !== room) return;
    if (room.currentTime + 1 < previousRoomTime) syncAudio(true);
    previousRoomTime = room.currentTime;
  });
  video.addEventListener('error', () => {
    if (video !== room) return;
    $('media-retry').hidden = false;
    $('media-retry').textContent = 'Animation unavailable · retry';
    announce('The artwork is still available. The room animation could not load.', 7000);
  });
  video.addEventListener('playing', () => { if (video === room) $('media-retry').hidden = true; });
}
setInterval(()=>{if(!room.paused&&!ambience.paused)syncAudio();},1800);
$('media-retry').addEventListener('click', playRoom);
playRoom();
document.addEventListener('visibilitychange', () => {
  updateClock();
  if (document.hidden) return;
  if (room.paused) playRoom();
  syncAudio(true);
  applyRoomAudio();
});

function showDock(){$('screening-dock').hidden=false;}
function setCrtMessage(title,status){$('crt-message-title').textContent=title;$('crt-message-status').textContent=status;$('crt-message').hidden=false;}
function setScreeningDetails(title, logline = '') {
  $('screening-title').textContent = title;
  const line = $('screening-logline');
  line.textContent = logline;
  line.hidden = !logline;
}
function setScreeningControls(enabled) {
  for (const id of ['crt-play', 'crt-volume', 'crt-sound']) $(id).disabled = !enabled;
}
function filmUnavailable() {
  state.screeningTape = false;
  state.crtListening = false;
  applyCrtAudio();
  crt.pause();
  setCrtMessage(state.film ? filmTitle(state.film) : 'Cartoon', 'Picture unavailable');
  $('screening-status').textContent = state.film
    ? 'The CRT could not read this video file. Select the tape again to retry.'
    : 'The CRT could not read the cartoon. Use Back to cartoon to retry.';
  setScreeningControls(false);
  applyRoomAudio();
}
function updateSelection(){document.querySelectorAll('.tape').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.film===state.film?.id)));}
function loadCrtSources(urls, selection) {
  crt.pause();
  crt.removeAttribute('src');
  const sources = urls.map(url => {
    const source = element('source');
    source.src = url;
    return source;
  });
  sources.at(-1)?.addEventListener('error', () => {
    if (selection === state.selection) filmUnavailable();
  }, { once: true });
  crt.replaceChildren(...sources);
  crt.load();
}
function playScreening() {
  const selection = state.selection;
  const title = state.film ? filmTitle(state.film) : 'Sailing beyond the storm';
  crt.play().then(() => {
    if (selection !== state.selection) return;
    if (crt.videoWidth === 0) { filmUnavailable(); return; }
    $('crt-message').hidden = true;
    if (state.film) $('screening-status').textContent = 'Playing in the CRT';
  }).catch(error => {
    if (selection !== state.selection || error.name === 'AbortError') return;
    if (error.name !== 'NotAllowedError') { filmUnavailable(); return; }
    setCrtMessage(title, 'Press Play');
    $('screening-status').textContent = 'Press Play to begin this screening.';
  });
}
function selectFilm(film) {
  if (!film) return;
  const selection = ++state.selection;
  const title = filmTitle(film);
  const sources = filmSources(film);
  const available = sources.length > 0;
  state.film = film;
  state.screeningTape = available;
  state.crtListening = available;
  if (available && Number(crtVolume.value) === 0) crtVolume.value = lastCrtVolume;
  pauseMusic();
  applyCrtAudio();
  applyRoomAudio();
  showDock();
  updateSelection();
  setScreeningDetails(title, film.logline);
  crt.setAttribute('aria-label', `${title} selected for the CRT`);
  $('crt-surface').classList.remove('idle');
  $('crt-time').textContent = '0:00';
  setScreeningControls(available);
  crt.loop = false;
  if (available) {
    setCrtMessage(title, 'Loading');
    $('screening-status').textContent = 'Loading your tape…';
  } else {
    setCrtMessage(title, film.linkUnavailable ? 'Video file needed' : 'Coming soon');
    $('screening-status').textContent = film.linkUnavailable
      ? 'A playable video file is needed for this tape.'
      : 'This tape’s screening is coming soon.';
  }
  loadCrtSources(sources, selection);
  if (available) playScreening();
}
function restoreCartoon(listen = false) {
  const alreadyIdle = !state.film && $('crt-message').hidden;
  ++state.selection;
  state.film = null;
  state.screeningTape = false;
  state.crtListening = listen;
  if (listen && Number(crtVolume.value) === 0) crtVolume.value = lastCrtVolume;
  applyCrtAudio();
  updateSelection();
  $('crt-surface').classList.add('idle');
  $('crt-message').hidden = true;
  crt.setAttribute('aria-label','Vintage black-and-white sailing cartoon');$('crt-time').textContent='0:00';
  setScreeningDetails('Sailing beyond the storm', 'Two friends sail toward a twinkling star, brave a storm, and meet a friendly alien.');
  $('screening-status').textContent='Original black-and-white cartoon · 28 seconds';
  setScreeningControls(true);crt.loop=true;
  if(!alreadyIdle||!crt.currentSrc.includes('crt-short-v2.mp4')){crt.replaceChildren();crt.src='assets/media/crt-short-v2.mp4';crt.load();}
  if (listen) { pauseMusic(); showDock(); }
  applyRoomAudio();
  playScreening();
}
$('back-cartoon').addEventListener('click',()=>restoreCartoon(false));
$('close-screening').addEventListener('click',()=>{$('screening-dock').hidden=true;});
$('crt-play').addEventListener('click', () => {
  if (!crt.paused) { crt.pause(); return; }
  playScreening();
});
function setCrtListening(listening) {
  state.crtListening = listening;
  applyCrtAudio();
  if (listening) pauseMusic();
  applyRoomAudio();
}
$('crt-sound').addEventListener('click', () => {
  const listening = crt.muted;
  if (listening && Number(crtVolume.value) === 0) crtVolume.value = lastCrtVolume;
  setCrtListening(listening);
});
crtVolume.addEventListener('input', () => {
  const listening = Number(crtVolume.value) > 0;
  if (listening) lastCrtVolume = crtVolume.value;
  setCrtListening(listening);
});
crt.addEventListener('timeupdate', () => {
  if (state.film && !filmSources(state.film).length) return;
  if (Number.isFinite(crt.duration)) {
    $('crt-time').textContent = `${formatTime(crt.currentTime)} / ${formatTime(crt.duration)}`;
  }
});
crt.addEventListener('play',()=>{$('crt-play').textContent='Pause';if(crt.videoWidth>0)$('crt-message').hidden=true;applyRoomAudio();});crt.addEventListener('pause',()=>{$('crt-play').textContent='Play';applyRoomAudio();});
crt.addEventListener('loadeddata',()=>{if(state.film&&filmSources(state.film).length){if(crt.videoWidth===0){filmUnavailable();return;}$('crt-message').hidden=true;$('screening-status').textContent=crt.paused?'Ready to play':'Playing in the CRT';}});
crt.addEventListener('ended',()=>{if(state.film)restoreCartoon(false);});
crt.addEventListener('error',()=>{if(crt.error&&(!state.film||filmSources(state.film).length))filmUnavailable();});

function setRecordPlaying(playing) {
  if (state.musicPlaying === playing) return;
  state.musicPlaying = playing;
  $('record-rotation').classList.toggle('playing', playing);
  if (playing) $('record-overlay').setAttribute('opacity', '1');
  document.querySelectorAll('button[data-action="music"]').forEach(button => {
    button.setAttribute('aria-pressed', String(playing));
  });
  applyRoomAudio();
}

function pauseMusic() {
  turntableAudio.pause();
  setRecordPlaying(false);
}

function showMusicError() {
  setRecordPlaying(false);
  turntableStatus.textContent = 'The song could not play. Click the turntable to retry.';
}

function toggleMusic() {
  $('hover-label').hidden = true;
  if (!turntableSource) {
    turntableStatus.textContent = 'The full song recording is coming soon.';
    return;
  }
  if (!turntableAudio.paused && !turntableAudio.ended) {
    pauseMusic();
    return;
  }

  turntableStatus.textContent = '';
  state.crtListening = false;
  applyCrtAudio();
  applyRoomAudio();
  turntableAudio.volume = .5;
  if (!turntableAudio.hasAttribute('src') || turntableAudio.error) turntableAudio.src = turntableSource;
  turntableAudio.play().catch(error => {
    if (error.name !== 'AbortError') showMusicError();
  });
}

turntableAudio.addEventListener('playing', () => {
  if (!turntableAudio.paused && !turntableAudio.ended) {
    turntableStatus.textContent = '';
    setRecordPlaying(true);
  }
});
for (const event of ['pause', 'ended', 'waiting']) {
  turntableAudio.addEventListener(event, () => setRecordPlaying(false));
}
turntableAudio.addEventListener('error', showMusicError);

const immersiveProjects = $('immersive-projects');
const immersivePrevious = $('immersive-previous');
const immersiveNext = $('immersive-next');
let immersiveProjectIndex = 0;
for(const project of portfolio.immersiveProjects){
  const card=element('article',undefined,'project-card');
  card.append(element('h3',project.title));
  const details=element('div',undefined,'project-details');
  if(project.description)details.append(element('p',project.description));
  if(project.tools?.length){
    const tools=element('ul',undefined,'project-tools');tools.setAttribute('aria-label','Tools used');
    for(const tool of project.tools)tools.append(element('li',tool));
    details.append(tools);
  }
  if(project.illustration){
    const overview=element('div',undefined,'project-overview');
    const figure=element('figure',undefined,'project-illustration');
    const illustration=element('img');
    illustration.src=project.illustration.src;
    illustration.alt=project.illustration.alt;
    illustration.width=project.illustration.width;
    illustration.height=project.illustration.height;
    illustration.decoding='async';
    figure.append(illustration,element('figcaption','Illustration of the installation'));
    overview.append(figure,details);
    card.append(overview);
  }else if(details.childElementCount){
    card.append(details);
  }
  const chapters=project.chapters?.length?project.chapters:project.videoSrc?[{title:project.title,videoSrc:project.videoSrc}]:[];
  if(chapters.length){
    if(project.videoNote)card.append(element('p',project.videoNote,'project-video-note'));
    const choices=element('div',undefined,'project-timeline');
    choices.setAttribute('role','group');choices.setAttribute('aria-label',`${project.title} video sequences`);
    const video=element('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.volume=.5;
    const controls=element('div',undefined,'project-playback');
    const status=element('p',undefined,'project-status');status.setAttribute('role','status');
    const sound=element('button','Enable sound','tool-button project-sound');
    let selected=chapters[0],revision=0;
    function updateProjectSound(){sound.textContent=video.muted?'Enable sound':'Mute project';sound.setAttribute('aria-pressed',String(!video.muted));}
    function videoFailure(){status.textContent=`${selected.title} · Video unavailable`;}
    function chooseChapter(chapter,autoplay=false){
      const selection=++revision;selected=chapter;video.pause();
      choices.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.chapter===chapter.id)));
      video.setAttribute('aria-label',`${project.title}: ${chapter.title} installation video`);
      status.textContent=`${chapter.title} · Ready to play`;
      video.src=directMediaURL(chapter.videoSrc);video.load();updateProjectSound();
      if(autoplay)video.play().catch(error=>{if(selection!==revision||error.name==='AbortError')return;if(error.name==='NotAllowedError')status.textContent=`${chapter.title} · Press Play to begin`;else videoFailure();});
    }
    for(const chapter of chapters){
      const button=element('button',chapter.title,'project-chapter');button.dataset.chapter=chapter.id||chapter.title;button.setAttribute('aria-pressed','false');
      if(!chapter.id)chapter.id=chapter.title;
      button.addEventListener('click',()=>chooseChapter(chapter,true));choices.append(button);
    }
    sound.addEventListener('click',()=>{
      video.muted=!video.muted;
      updateProjectSound();
    });
    video.addEventListener('volumechange',updateProjectSound);
    video.addEventListener('play',()=>{
      if (card.hidden || !$('immersive-dialog').open) { video.pause(); return; }
      state.projectPlaying=true;state.crtListening=false;applyCrtAudio();pauseMusic();applyRoomAudio();status.textContent=`Playing: ${selected.title}`;
    });
    video.addEventListener('pause',()=>{
      if (!card.hidden) { state.projectPlaying=false; applyRoomAudio(); }
      status.textContent=`Paused: ${selected.title}`;
    });
    video.addEventListener('ended',()=>{
      if (!card.hidden) { state.projectPlaying=false; applyRoomAudio(); }
      status.textContent=`${selected.title} · Finished`;
    });
    video.addEventListener('error',videoFailure);
    controls.append(status,sound);
    if(chapters.length>1)card.append(choices);
    card.append(video,controls);
    immersiveProjects.append(card);
    chooseChapter(chapters[0]);
  }else immersiveProjects.append(card);
}

const comingSoon = element('article', undefined, 'project-card project-coming-soon');
comingSoon.append(element('h3', 'Coming Soon'));
immersiveProjects.append(comingSoon);
const immersivePages = [...immersiveProjects.children];
$('immersive-pagination').hidden = immersivePages.length < 2;

function showImmersiveProject(index) {
  const page = immersivePages[index];
  if (!page) return;
  if (index !== immersiveProjectIndex) {
    immersivePages[immersiveProjectIndex].querySelector('video')?.pause();
    state.projectPlaying = false;
    applyRoomAudio();
  }
  immersiveProjectIndex = index;
  for (const card of immersivePages) card.hidden = card !== page;
  immersivePrevious.disabled = index === 0;
  immersiveNext.disabled = index === immersivePages.length - 1;
  $('immersive-page-status').textContent = page.querySelector('h3').textContent;
}
immersivePrevious.addEventListener('click', () => {
  showImmersiveProject(immersiveProjectIndex - 1);
  if (immersivePrevious.disabled) immersiveNext.focus();
});
immersiveNext.addEventListener('click', () => {
  showImmersiveProject(immersiveProjectIndex + 1);
  if (immersiveNext.disabled) immersivePrevious.focus();
});
showImmersiveProject(0);

function renderGallery(){const photos=portfolio.photographs;const available=photos.length>0;$('gallery-image').hidden=!available;$('gallery-empty').hidden=available;$('gallery-previous').disabled=!available;$('gallery-next').disabled=!available;if(available){state.gallery=(state.gallery+photos.length)%photos.length;const photo=photos[state.gallery];$('gallery-image').src=photo.src;$('gallery-image').alt=photo.alt;$('gallery-caption').textContent=photo.caption||`Photograph ${state.gallery+1} of ${photos.length}`;}}
function advanceGallery(direction){state.gallery+=direction;renderGallery();}
$('gallery-previous').addEventListener('click',()=>advanceGallery(-1));$('gallery-next').addEventListener('click',()=>advanceGallery(1));$('gallery-dialog').addEventListener('keydown',event=>{if(event.key==='ArrowLeft')advanceGallery(-1);if(event.key==='ArrowRight')advanceGallery(1);});
let touchStart=0;$('film-gallery').addEventListener('touchstart',event=>{touchStart=event.changedTouches[0].screenX;},{passive:true});$('film-gallery').addEventListener('touchend',event=>{const dx=event.changedTouches[0].screenX-touchStart;if(Math.abs(dx)>45)advanceGallery(dx<0?1:-1);},{passive:true});

updateClock();
applyCrtAudio();
applyRoomAudio();
if (navigator.userActivation?.isActive) enterInitialFullscreen();
setInterval(updateClock, 1000);

// Small integration API for the room's interactive controls.
window.Studio = {
  state,
  selectFilm: id => selectFilm(portfolio.films.find(film => film.id === id)),
  restoreCartoon,
  setLamp
};
