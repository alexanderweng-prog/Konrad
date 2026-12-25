'use strict';
// Gemeinsame Grundlagen: Speicher, Ton, Dialoge, Spielwechsel, Canvas-Schleife

const $ = id => document.getElementById(id);
const zufall = (a, b) => a + Math.random() * (b - a);
const ganz = (a, b) => Math.floor(zufall(a, b + 1));
const eins = liste => liste[Math.floor(Math.random() * liste.length)];
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
const mische = liste => {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = ganz(0, i); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
};
const sicher = text => String(text).replace(/[&<>"]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[z]));

const speicher = {
  lies(schluessel, sonst) {
    try { return JSON.parse(localStorage.getItem('anpfiff.' + schluessel)) ?? sonst; } catch { return sonst; }
  },
  schreib(schluessel, wert) {
    try { localStorage.setItem('anpfiff.' + schluessel, JSON.stringify(wert)); } catch { /* privater Modus: dann eben ohne Speichern */ }
  },
};

const profil = Object.assign({ name: 'Konrad', nr: 1, muenzen: 60, ton: false, best: {}, sticker: {}, pakete: 3, richtig: 0, lern: {} }, speicher.lies('profil', {}));
if (!profil.nrNeu) { if (profil.nr === 10) profil.nr = 1; profil.nrNeu = true; } // frühere Vorgabe 10 einmalig auf 1 umstellen
const profilSichern = () => speicher.schreib('profil', profil);

/** Speichert einen Bestwert und sagt, ob er neu ist. */
function bestwert(spiel, wert) {
  if (wert <= (profil.best[spiel] || 0)) return false;
  profil.best[spiel] = wert;
  profilSichern();
  return true;
}

// ---------- Ton (standardmässig aus, damit es im Zimmer leise bleibt) ----------
let audio;
function piep(freq, dauer = .12, form = 'sine', laut = .12, ziel = freq, start = 0) {
  if (!profil.ton) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
  const t = audio.currentTime + start, o = audio.createOscillator(), g = audio.createGain();
  o.type = form;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(ziel, t + dauer);
  g.gain.setValueAtTime(laut, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dauer);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + dauer);
}
const ton = {
  schuss: () => piep(170, .13, 'triangle', .3, 60),
  tor: () => [523, 659, 784, 1047].forEach((f, i) => piep(f, .2, 'square', .05, f, i * .09)),
  daneben: () => piep(220, .35, 'sawtooth', .06, 90),
  pfiff: () => piep(2100, .3, 'square', .04, 2250),
  klick: () => piep(600, .05, 'sine', .1),
};

// ---------- Dialog ----------
/** knoepfe: [[Text, Funktion, istHauptknopf], …] – jeder Knopf schliesst den Dialog. */
function dialog(html, knoepfe) {
  $('dialogbox').onclick = null;
  $('dialogbox').innerHTML = html + '<div class="knoepfe"></div>';
  const leiste = $('dialogbox').lastChild;
  knoepfe.forEach(([text, tun, haupt]) => {
    const b = document.createElement('button');
    b.className = 'k' + (haupt ? ' rot' : '');
    b.textContent = text;
    b.onclick = () => { ton.klick(); $('dialog').hidden = true; tun && tun(); };
    leiste.append(b);
  });
  $('dialog').hidden = false;
}

/** Laufende Spiele stehen still, solange ein Dialog oder der Tor-Alarm offen ist. */
const pausiert = () => !$('dialog').hidden || !$('alarm').hidden;

/** Spielende: Münzen gutschreiben und Nochmal/Zurück anbieten. */
function spielende(titel, text, muenzen, nochmal, nochmalText = 'Nochmal spielen') {
  profil.muenzen += muenzen;
  profilSichern();
  const lohn = muenzen ? `<p><b>+${muenzen} Münzen</b> für Sticker und Transfers.</p>` : '';
  dialog(`<h2>${titel}</h2><p>${text}</p>${lohn}`, [[nochmalText, nochmal, true], ['Aufhören', zurueck]]);
}

// ---------- Spielwechsel ----------
const spiele = {};          // Schlüssel -> { titel, start(buehne), von?: Schlüssel der Übersicht, kurz?(): Text für die Kachel }
let offen = null, aufraeumen = null;   // offene Seite und Funktion, die sie stoppt

function oeffne(schluessel) {
  schliesse();
  offen = schluessel;
  $('home').hidden = true;
  $('spiel').hidden = false;
  $('titel').textContent = spiele[schluessel].titel;
  $('hilfeHier').hidden = schluessel === 'hilfe';
  aufraeumen = spiele[schluessel].start($('buehne')) || null;
}
function schliesse() {
  if (aufraeumen) aufraeumen();
  aufraeumen = null;
  $('dialog').hidden = true;
  $('buehne').innerHTML = '';
  $('info').textContent = '';
}
const zurueck = () => { const von = offen && spiele[offen].von; von ? oeffne(von) : heim(); };
function heim() {
  schliesse();
  offen = null;
  $('spiel').hidden = true;
  $('home').hidden = false;
  zeichneStart();
}

// ---------- Canvas-Schleife mit fester Spielfläche von 1000 x 650 ----------
const B = 1000, H = 650;
/** spiel: { schritt(dt), male(c), runter(x,y,finger), zieh(x,y,finger), hoch(x,y,finger) } – gibt die Stopp-Funktion zurück. */
function leinwand(buehne, spiel) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d');
  buehne.append(cv);
  let mass = 1, laeuft = true, zuletzt = 0;
  const passe = () => {
    const m = Math.min(buehne.clientWidth / B, buehne.clientHeight / H);
    const dichte = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.width = B * m + 'px';
    cv.style.height = H * m + 'px';
    cv.width = Math.round(B * m * dichte);
    cv.height = Math.round(H * m * dichte);
    mass = m * dichte;
  };
  const ort = e => {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * B, (e.clientY - r.top) / r.height * H];
  };
  cv.onpointerdown = e => { e.preventDefault(); if (cv.setPointerCapture) try { cv.setPointerCapture(e.pointerId); } catch { } spiel.runter && spiel.runter(...ort(e), e.pointerId); };
  cv.onpointermove = e => spiel.zieh && spiel.zieh(...ort(e), e.pointerId);
  cv.onpointerup = cv.onpointercancel = e => spiel.hoch && spiel.hoch(...ort(e), e.pointerId);
  window.addEventListener('resize', passe);
  passe();
  const bild = t => {
    if (!laeuft) return;
    const dt = Math.min((t - zuletzt) / 1000 || 0, .05);
    zuletzt = t;
    if (!pausiert()) spiel.schritt(dt);
    c.setTransform(mass, 0, 0, mass, 0, 0);
    spiel.male(c);
    requestAnimationFrame(bild);
  };
  requestAnimationFrame(bild);
  return () => { laeuft = false; window.removeEventListener('resize', passe); };
}
