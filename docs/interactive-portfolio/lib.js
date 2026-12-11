export const WORLD = { width: 1920, height: 1080 };
const mesaDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Phoenix', year: 'numeric', month: 'numeric', day: 'numeric'
});
export function mesaClock(date = new Date(), seconds = false) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Phoenix', hour: 'numeric', minute: '2-digit',
    ...(seconds ? { second: '2-digit' } : {}), hour12: true
  }).format(date);
}
// NOAA solar position equations for Mesa's latitude and longitude.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
export function mesaDaylight(date = new Date()) {
  const { year, month, day } = Object.fromEntries(mesaDate.formatToParts(date)
    .filter(part => part.type !== 'literal')
    .map(part => [part.type, Number(part.value)]));
  const startOfYear = Date.UTC(year, 0, 1);
  const utcMidnight = Date.UTC(year, month - 1, day);
  const yearDuration = Date.UTC(year + 1, 0, 1) - startOfYear;
  const yearAngle = 2 * Math.PI * (utcMidnight - startOfYear) / yearDuration;
  const equationOfTime = 229.18 * (0.000075 + 0.001868 * Math.cos(yearAngle)
    - 0.032077 * Math.sin(yearAngle) - 0.014615 * Math.cos(2 * yearAngle)
    - 0.040849 * Math.sin(2 * yearAngle));
  const declination = 0.006918 - 0.399912 * Math.cos(yearAngle) + 0.070257 * Math.sin(yearAngle)
    - 0.006758 * Math.cos(2 * yearAngle) + 0.000907 * Math.sin(2 * yearAngle)
    - 0.002697 * Math.cos(3 * yearAngle) + 0.00148 * Math.sin(3 * yearAngle);
  const radians = Math.PI / 180;
  const latitude = 33.4152 * radians;
  const longitude = -111.8315;
  const horizon = 90.833 * radians;
  const hourAngle = Math.acos(Math.cos(horizon) / (Math.cos(latitude) * Math.cos(declination))
    - Math.tan(latitude) * Math.tan(declination)) / radians;
  const noonMinutes = 720 - 4 * longitude - equationOfTime;
  const sunrise = new Date(utcMidnight + (noonMinutes - 4 * hourAngle) * 60000);
  const sunset = new Date(utcMidnight + (noonMinutes + 4 * hourAngle) * 60000);
  return { sunrise, sunset, night: date < sunrise || date >= sunset };
}
export function directMediaURL(value) {
  if (!value) return null;
  if (!/^https?:/i.test(value)) return /^(?:javascript|data|file):/i.test(value) ? null : value;
  const url = new URL(value);
  if (url.hostname === 'www.dropbox.com' || url.hostname === 'dropbox.com') {
    url.searchParams.delete('dl'); url.searchParams.delete('st'); url.searchParams.set('raw', '1');
  }
  return url.href;
}
// Maps a rectangular HTML surface to four points in the illustrated room.
export function projectiveMatrix(width, height, points) {
  const source = [[0, 0], [width, 0], [width, height], [0, height]];
  const rows = [];
  source.forEach(([x, y], i) => {
    const [u, v] = points[i];
    rows.push([x, y, 1, 0, 0, 0, -u*x, -u*y, u]);
    rows.push([0, 0, 0, x, y, 1, -v*x, -v*y, v]);
  });
  for (let i = 0; i < 8; i++) {
    let pivot = i;
    for (let j = i + 1; j < 8; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[pivot][i])) pivot = j;
    [rows[i], rows[pivot]] = [rows[pivot], rows[i]];
    const divisor = rows[i][i];
    if (Math.abs(divisor) < 1e-12) throw new Error('Invalid screen quadrilateral');
    for (let k = i; k <= 8; k++) rows[i][k] /= divisor;
    for (let j = 0; j < 8; j++) if (j !== i) {
      const factor = rows[j][i];
      for (let k = i; k <= 8; k++) rows[j][k] -= factor * rows[i][k];
    }
  }
  const [a,b,c,d,e,f,g,h] = rows.map(row => row[8]);
  return [a,d,0,g,b,e,0,h,0,0,1,0,c,f,0,1];
}
export function cssMatrix(width, height, points) { return `matrix3d(${projectiveMatrix(width,height,points).join(',')})`; }
export function nextLamp(value) { return value === 'on' ? 'dim' : 'on'; }
export function filmTitle(film) { return film.title || film.accessibleTitle || 'Blank tape'; }
export function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}
