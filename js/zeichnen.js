'use strict';
// Figuren, Ball und Kulissen für alle Canvas-Spiele

const SCHRIFT = '"Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';
const VFB = { trikot: '#ffffff', ring: '#e2001a', hose: '#ffffff', muster: 'ring', haut: '#f0c39a', haar: '#5a3a22' };

function schreibe(c, text, x, y, groesse, farbe = '#fff', ausrichtung = 'center', dicke = 700) {
  c.font = `${dicke} ${groesse}px ${SCHRIFT}`;
  c.textAlign = ausrichtung;
  c.textBaseline = 'middle';
  c.fillStyle = farbe;
  c.fillText(text, x, y);
}
function kreis(c, x, y, r, farbe) {
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = farbe; c.fill();
}
function strich(c, punkte, breite, farbe) {
  c.beginPath();
  punkte.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.lineWidth = breite; c.strokeStyle = farbe; c.lineCap = c.lineJoin = 'round'; c.stroke();
}

function ball(c, x, y, r, dreh = 0) {
  c.save();
  c.translate(x, y); c.rotate(dreh);
  kreis(c, 0, 0, r, '#fff');
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip();
  const fuenfeck = (px, py, pr, w) => {
    c.beginPath();
    for (let i = 0; i < 5; i++) c.lineTo(px + pr * Math.cos(w + i * 1.2566), py + pr * Math.sin(w + i * 1.2566));
    c.fillStyle = '#1b1d24'; c.fill();
  };
  fuenfeck(0, 0, r * .36, -1.57);
  for (let i = 0; i < 5; i++) {
    const w = -1.57 + i * 1.2566;
    fuenfeck(Math.cos(w) * r * .95, Math.sin(w) * r * .95, r * .34, w + 3.14);
    strich(c, [[Math.cos(w) * r * .36, Math.sin(w) * r * .36], [Math.cos(w) * r * .7, Math.sin(w) * r * .7]], r * .06, '#1b1d24');
  }
  c.restore();
  c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = Math.max(1, r * .07); c.strokeStyle = '#1b1d24'; c.stroke();
}

/** Trikotmuster in der Zweitfarbe, gezeichnet auf den Rumpf (x -17…17, y -74…-40). */
const MUSTER = {
  ring: c => c.fillRect(-18, -64, 36, 10),
  streifen: c => [-13, -3, 7].forEach(x => c.fillRect(x, -75, 6, 36)),
  quer: c => [-71, -60, -49].forEach(y => c.fillRect(-18, y, 36, 5.5)),
  haelfte: c => c.fillRect(0, -75, 18, 36),
  schaerpe: c => { c.beginPath(); [[-18, -75], [-6, -75], [18, -49], [18, -39], [12, -39], [-18, -65]].forEach(p => c.lineTo(...p)); c.fill(); },
  karo: c => { for (let i = 0; i < 20; i++) if ((i % 4 + Math.floor(i / 4)) % 2) c.fillRect(-18 + i % 4 * 9, -75 + Math.floor(i / 4) * 9, 9, 9); },
  punkte: c => [[-11, -68], [0, -68], [11, -68], [-6, -58], [6, -58], [-11, -48], [0, -48], [11, -48]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }),
  glatt: () => { },
};
const rgb = f => [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16));
const istDunkel = farbe => { const [r, g, b] = rgb(farbe); return r * .3 + g * .59 + b * .11 < 140; };
/** Abstand zweier Farben, 0 bis 441. */
const fern = (a, b) => Math.hypot(...rgb(a).map((x, i) => x - rgb(b)[i]));

/** Spielfigur. (x,y) = Füsse, h = Höhe, o = Farben + { arme:'hoch'|'seite', dreh, handschuh, hinten, schritt, muster, nr, name } */
function figur(c, x, y, h, o = VFB) {
  const e = h / 100, lauf = Math.sin(o.schritt || 0) * 9;
  c.save();
  c.translate(x, y); c.rotate(o.dreh || 0); c.scale(e, e);
  strich(c, [[-8, -36], [-9 + lauf, -4]], 9, o.haut);
  strich(c, [[8, -36], [9 - lauf, -4]], 9, o.haut);
  strich(c, [[-9 + lauf, -14], [-9 + lauf, -4]], 10, o.ring || o.trikot);
  strich(c, [[9 - lauf, -14], [9 - lauf, -4]], 10, o.ring || o.trikot);
  const haende = o.arme === 'hoch' ? [[-22, -98], [22, -98]] : o.arme === 'seite' ? [[-36, -68], [36, -68]] : [[-22, -44], [22, -44]];
  haende.forEach(([hx, hy], i) => {
    const s = i ? 1 : -1;
    strich(c, [[s * 14, -68], [hx, hy]], 8, o.haut);
    strich(c, [[s * 14, -68], [s * 14 + (hx - s * 14) * .45, -68 + (hy + 68) * .45]], 10, o.trikot);
    if (o.handschuh) kreis(c, hx, hy, 7.5, '#ffd21f');
  });
  c.fillStyle = o.hose; c.fillRect(-15, -44, 30, 14);
  c.fillStyle = o.trikot; c.beginPath(); c.moveTo(-17, -74); c.lineTo(17, -74); c.lineTo(15, -40); c.lineTo(-15, -40); c.fill();
  if (o.ring) { c.save(); c.clip(); c.fillStyle = o.ring; MUSTER[o.muster || 'ring'](c); c.restore(); }
  if (o.hinten && o.nr) {
    const hell = istDunkel(o.trikot);
    c.lineJoin = 'round'; c.strokeStyle = hell ? '#1b1d24' : '#ffffff';
    [[o.name, 6.5, -69, 1.6], [o.nr, 21, -54, 3]].forEach(([text, g, ty, rand]) => {
      if (!text) return;
      c.font = `800 ${g}px ${SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = rand;
      c.strokeText(text, 0, ty, 29); c.fillStyle = hell ? '#ffffff' : '#1b1d24'; c.fillText(text, 0, ty, 29);
    });
  }
  kreis(c, 0, -86, 12, o.haut);
  c.fillStyle = o.haar || '#3b2a1e';
  c.beginPath();
  if (o.hinten) c.arc(0, -87, 12.6, 0, 7); else c.arc(0, -88, 12.6, 3.1, 6.35);
  c.fill();
  if (!o.hinten) { kreis(c, -4, -85, 1.6, '#1b1d24'); kreis(c, 4, -85, 1.6, '#1b1d24'); }
  c.restore();
}

function rasen(c, oben, hell = '#2f8a4e', dunkel = '#2a7f47') {
  const n = 7, hoch = H - oben;
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? hell : dunkel;
    c.fillRect(0, oben + hoch * (i / n) ** 1.4, B, hoch);
  }
}

// Zuschauerbild einmal vorzeichnen, das spart dem alten iPad Arbeit
let kurveBild;
function kurve(c, hoch) {
  if (!kurveBild) {
    kurveBild = document.createElement('canvas');
    kurveBild.width = B; kurveBild.height = 260;
    const k = kurveBild.getContext('2d');
    k.fillStyle = '#23262f'; k.fillRect(0, 0, B, 260);
    for (let y = 8; y < 260; y += 15) for (let x = (y % 2) * 8; x < B; x += 16) {
      const px = x + zufall(-2, 2), py = y + zufall(-2, 2);
      k.fillStyle = eins(['#e2001a', '#fff', '#e2001a', '#d9dce2', '#7c1220']); k.fillRect(px - 5, py + 3, 10, 9);
      kreis(k, px, py, 4, eins(['#f0c39a', '#c98f62', '#8a5a3a', '#f5d3b3']));
    }
  }
  c.drawImage(kurveBild, 0, 0, B, 260, 0, 0, B, hoch);
}

// ---------- Eigene Figur der App: Fuchs Flitz (SVG) ----------
const FUCHS = `<svg viewBox="0 0 150 190" role="img" aria-label="Fuchs Flitz">
<path d="M112 150c34 4 40-34 22-58 2 24-14 34-28 38z" fill="#e8762c"/><path d="M134 92c10 14 10 28 4 40-6-10-8-26-4-40z" fill="#fff"/>
<path d="M50 150v32M88 150v32" stroke="#4a2a1a" stroke-width="15" stroke-linecap="round"/>
<path d="M36 104 18 74M102 104l24 20" stroke="#e8762c" stroke-width="14" stroke-linecap="round"/>
<path d="M38 92h62l6 62H32z" fill="#fff" stroke="#1b1d24" stroke-width="2.5"/><path d="M36.600 108h64.800l2 20H34.700z" fill="#a80014"/>
<path d="M28 6 40 44 62 24zM110 6 98 44 76 24z" fill="#e8762c"/><path d="M34 17l7 20 10-10zM104 17l-7 20-10-10z" fill="#4a2a1a"/>
<path d="M69 98C40 92 22 66 30 40c10-20 68-20 78 0 8 26-10 52-39 58z" fill="#e8762c"/>
<path d="M69 98C48 92 32 76 29 58c18-2 32 8 40 22 8-14 22-24 40-22-3 18-19 34-40 40z" fill="#fff"/>
<circle cx="52" cy="54" r="5" fill="#1b1d24"/><circle cx="86" cy="54" r="5" fill="#1b1d24"/><ellipse cx="69" cy="90" rx="7" ry="5.500" fill="#1b1d24"/></svg>`;

/** Eigenes Bild aus /bilder verwenden, falls vorhanden; sonst Ersatz zeigen. */
function bildOder(ziel, datei, ersatz, geladen) {
  const bild = new Image();
  bild.alt = '';
  bild.onload = () => { ziel.replaceChildren(bild); geladen && geladen(bild.src); };
  ziel.innerHTML = ersatz;
  bild.src = datei;
}
