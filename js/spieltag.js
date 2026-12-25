'use strict';
// Spieltag: Countdown zum nächsten VfB-Spiel und Tor-Alarm, solange die App offen ist

/** VfB-Spiele von vor zwei bis in sechs Wochen, gekürzt; bleibt für offline gespeichert. */
let vfbSpiele = speicher.lies('vfbspiele', []);
let alarmStand = null;   // { id, tore } des laufenden Spiels, beim ersten Nachsehen gesetzt

const tagVon = zeit => new Date(zeit).setHours(0, 0, 0, 0);
const inTagen = zeit => Math.round((tagVon(zeit) - tagVon(Date.now())) / 864e5);
const naechstesSpiel = () => vfbSpiele.find(s => !s.fertig && s.zeit > Date.now() - 3 * 3600e3);
const heuteSpielt = () => vfbSpiele.some(s => inTagen(s.zeit) === 0);
const uhrzeit = zeit => new Date(zeit).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

/** Merkt sich die Spiele aus der Abfrage von spielMelden(). */
function spieleMerken(liste) {
  vfbSpiele = liste.map(m => {
    const heim = m.team1.teamId === VFB_ID, gegner = heim ? m.team2 : m.team1;
    return { id: m.matchID, zeit: Date.parse(m.matchDateTimeUTC), fertig: m.matchIsFinished, heim, gegner: gegner.shortName || gegner.teamName, liga: m.leagueName.replace(/ \d{4}\/\d{4}$/, '').replace(/^1\. Fu(ß|ss)ball-/, '') };
  }).sort((a, b) => a.zeit - b.zeit);
  speicher.schreib('vfbspiele', vfbSpiele);
}

function countdownText(s) {
  const n = inTagen(s.zeit), gegen = `${s.heim ? 'gegen' : 'bei'} ${s.gegner}`;
  const kopf = s.zeit < Date.now() ? 'Der VfB spielt jetzt!' : n === 0 ? `Heute um ${uhrzeit(s.zeit)} Uhr!` : n === 1 ? 'Morgen ist Spieltag!' : `Noch ${n}-mal schlafen`;
  return [kopf, n > 0 ? `${gegen}, ${new Date(s.zeit).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long' })}` : gegen];
}
function zeichneCountdown() {
  const s = naechstesSpiel(), b = $('countdown');
  b.hidden = !s;
  if (!s) return;
  const [kopf, unten] = countdownText(s);
  b.innerHTML = `<b>${kopf}</b><span>${sicher(unten)}</span>`;
}
function spielDialog() {
  const s = naechstesSpiel();
  if (!s) return;
  dialog(`<h2>${countdownText(s)[0]}</h2><p><b>${s.heim ? `VfB Stuttgart gegen ${sicher(s.gegner)}` : `${sicher(s.gegner)} gegen VfB Stuttgart`}</b><br>${sicher(s.liga)}, ${new Date(s.zeit).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}, ${uhrzeit(s.zeit)} Uhr<br>${s.heim ? 'Heimspiel in Stuttgart' : 'Auswärtsspiel'}</p>
    <p>Lass die App beim Spiel offen. Trifft der VfB, gibt es Tor-Alarm!</p>`,
    [['Alles klar', null, true], ['Tor-Alarm ausprobieren', () => torAlarm([1, 0], 'Nur zum Ausprobieren')], ['Zur Liga live', () => oeffne('live')]]);
}

/** Schaut beim laufenden Spiel nach, ob der VfB getroffen hat. */
async function torSchauen() {
  const s = naechstesSpiel();
  if (document.hidden || !s || s.zeit > Date.now()) return;
  let m;
  try { m = kuerze(await hole(`getmatchdata/${s.id}`)); } catch { return; /* beim nächsten Mal wieder */ }
  if (!m.stand) return;
  const [wir, die] = s.heim ? m.stand : [m.stand[1], m.stand[0]];
  if (alarmStand && alarmStand.id === s.id && wir > alarmStand.tore) {
    const letztes = m.tore[m.tore.length - 1];
    torAlarm([wir, die], letztes && letztes.wer ? `${letztes.wer}${letztes.min ? `, ${letztes.min}. Minute` : ''}` : `gegen ${s.gegner}`);
  }
  alarmStand = { id: s.id, tore: wir };
  if (m.fertig) { s.fertig = true; speicher.schreib('vfbspiele', vfbSpiele); zeichneCountdown(); }
}

/** Konfetti und Jubel über allem. Laufende Spiele pausieren so lange, ein Tipp beendet den Alarm. */
function torAlarm([wir, die], text, ruf = 'TOOOR!', verein = 'VfB') {
  const a = $('alarm');
  a.innerHTML = `<canvas></canvas><div><p class="torruf">${ruf}</p><p class="torstand">${sicher(verein)} <b>${wir}:${die}</b></p><p>${sicher(text)}</p>${fritzleBild()}</div>`;
  a.hidden = false;
  const cv = a.firstChild, c = cv.getContext('2d'), b = cv.width = innerWidth, h = cv.height = innerHeight, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const flocken = Array.from({ length: 110 }, () => ({ x: zufall(0, b), y: zufall(-h, h * .4), v: zufall(130, 330), w: zufall(0, 6), g: zufall(8, 17), f: eins(['#fff', '#ffd21f', '#fff', '#1b1d24']) }));
  const start = performance.now();
  let zuletzt = start;
  const ende = () => { a.hidden = true; a.innerHTML = ''; };
  a.onclick = ende;
  [0, .9, 1.8].forEach(s => [523, 659, 784, 1047].forEach((f, i) => piep(f, .22, 'square', .05, f, s + i * .1)));
  const bild = t => {
    if (a.hidden || a.firstChild !== cv) return;
    if (t - start > 9000) return ende();
    const dt = Math.min((t - zuletzt) / 1000, .05);
    zuletzt = t;
    c.clearRect(0, 0, b, h);
    for (const f of flocken) {
      f.y += f.v * dt; f.w += dt * 3;
      if (f.y > h + 20) { f.y = -20; f.x = zufall(0, b); }
      c.fillStyle = f.f; c.fillRect(f.x + Math.sin(f.w) * 18, f.y, f.g, f.g * Math.abs(Math.cos(f.w)) + 2);
    }
    if (!ruhig) requestAnimationFrame(bild); else setTimeout(ende, 9000);
  };
  requestAnimationFrame(bild);
}
