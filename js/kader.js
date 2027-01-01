'use strict';
// Ligen, Vereine und Spieler. Weitere Ligen: Datei in daten/ anlegen und in index.html einbinden.

const ligen = [], vereine = {}, spieler = {};
const POSITION = { T: 'Tor', A: 'Abwehr', M: 'Mittelfeld', S: 'Sturm', X: 'Position offen' };

const alsDatei = name => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/ł/g, 'l').toLowerCase().replace(/[^a-z0-9]+/g, '-');

function liga(l) {
  ligen.push(l);
  for (const v of l.vereine) {
    vereine[v.id] = v;
    v.spieler = 'TAMSX'.split('').flatMap(pos => (v[pos] || '').split('|').filter(Boolean).map(zeile => {
      const [, nr, name, datum] = zeile.match(/^(\d+) (.+) (\d{6})$/);
      const jahr = +datum.slice(4), geb = +datum && new Date(jahr > 26 ? 1900 + jahr : 2000 + jahr, datum.slice(2, 4) - 1, +datum.slice(0, 2));
      const s = { id: `${v.id}-${alsDatei(name)}`, nr: +nr, name, pos, geb, verein: v };
      s.staerke = staerkeVon(s);
      return spieler[s.id] = s;
    }));
  }
}

/** Ergänzt Bundesliga-Zahlen, Titel und Stationen (Format siehe daten/bundesliga1-profile.js). */
function profile(proVerein) {
  for (const [verein, text] of Object.entries(proVerein)) {
    const zeilen = new Map(text.split('\n').map(z => { const [schluessel, ...rest] = z.split(';'); return [schluessel, rest]; }));
    for (const s of vereine[verein].spieler) {
      const tag = s.geb && [s.geb.getDate(), s.geb.getMonth() + 1, s.geb.getFullYear() % 100].map(z => String(z).padStart(2, '0')).join('');
      const z = zeilen.get(s.name) || zeilen.get(tag);
      if (!z) continue;
      const zahlen = (t, n) => t ? t.split(',').map(Number) : Array(n).fill(0);
      const [saison, gesamt, land] = [zahlen(z[1], 2), zahlen(z[2], 3), zahlen(z[3], 2)];
      s.profil = {
        nation: z[0] === 'D' ? 'Deutschland' : z[0], spiele25: saison[0], tore25: saison[1], spiele: gesamt[0], tore: gesamt[1], gelb: gesamt[2], laender: land[0], laenderTore: land[1],
        titel: [...z[4].matchAll(/([A-Z])(\d+)/g)].map(t => [t[1], +t[2]]),
        stationen: (z[5] || '').split('/').filter(Boolean).map(t => { const [, name, von, bis] = t.match(/^(.+) (\d\d)(?:-(\d\d))?$/); return { name, von: '20' + von, bis: bis && '20' + bis }; }),
      };
    }
  }
}

/** Ergänzt die Laufleistung (Format siehe daten/bundesliga1-laufen.js). */
function kilometer(proVerein) {
  for (const [verein, text] of Object.entries(proVerein)) {
    for (const [, name, km] of text.matchAll(/([^|]+) ([\d.]+)/g)) vereine[verein].spieler.find(s => s.name === name).km = +km;
  }
}

function toreOhneProfil(tore) {
  for (const s of Object.values(spieler)) if (!s.profil) s.tore25 = tore[s.name] || 0;
}

const alter = s => s.geb ? Math.floor((Date.now() - s.geb) / 31557600000) : null;

// Spielwerte für den Manager: erfunden, nur ein paar bekannte Spieler sind von Hand gesetzt
const STARS = {
  'Harry Kane': 90, 'Michael Olise': 89, 'Jamal Musiala': 87, 'Joshua Kimmich': 87, 'Luis Diaz': 86, 'Jonathan Tah': 85, 'Dayot Upamecano': 85,
  'Manuel Neuer': 83, 'Alphonso Davies': 83, 'Aleksandar Pavlović': 83, 'Nico Schlotterbeck': 86, 'Gregor Kobel': 86, 'Serhou Guirassy': 85, 'Felix Nmecha': 82,
  'Christopher Nkunku': 82, 'David Raum': 82, 'Edmond Tapsoba': 82, 'Moussa Diaby': 82, 'Patrik Schick': 82, 'Victor Boniface': 79, 'Christoph Baumgartner': 81,
  'Deniz Undav': 83, 'Angelo Stiller': 83, 'Maximilian Mittelstädt': 80, 'Jamie Leweling': 81, 'Chris Führich': 78, 'Bilal El Khannouss': 80, 'Ermedin Demirovic': 79,
  'Jeff Chabot': 78, 'Atakan Karazor': 77, 'Finn Jeltsch': 76, 'Dennis Seimen': 77, 'Fabian Bredlow': 72, 'Nadiem Amiri': 81, 'Andrej Kramarić': 79, 'Oliver Baumann': 81, 'Said El Mala': 80,
  'Vincenzo Grifo': 80, 'Noah Atubolu': 81, 'Robin Koch': 79, 'Jonathan Burkardt': 80, 'Tim Kleindienst': 78, 'Can Uzun': 79,
};
function staerkeVon(s) {
  if (STARS[s.name]) return STARS[s.name];
  const wuerfel = [...s.id].reduce((h, z) => (h * 31 + z.charCodeAt(0)) >>> 0, 7) % 11 - 5;
  const jung = s.geb && alter(s) < 20 ? -7 : 0;
  return Math.round(65 + s.verein.vorjahr[1] * .1 + wuerfel + jung + (s.nr && s.nr < 12 ? 3 : 0));
}

// ---------- Stickerbild: Foto aus bilder/spieler/<id>.jpg, sonst ein gezeichnetes Trikot ----------
const HAUT = '#e9bd94';
/** Trikotmuster in der zweiten Vereinsfarbe auf dem Rumpf (x 23 bis 77, y 12 bis 110). */
const TRIKOTMUSTER = {
  glatt: () => '', quer: g => `<path d="M23 26h54v15H23zM23 56h54v15H23zM23 86h54v15H23z" fill="${g}"/>`, streifen: g => `<path d="M29 11h9v99h-9zM45.500 12h9v98h-9zM62 11h9v99h-9z" fill="${g}"/>`,
  halb: g => `<path d="M50 14q7-1 12-6l15 6v96H50z" fill="${g}"/>`, schraeg: g => `<path d="M23 24v24l54 54V78z" fill="${g}"/>`, ring: g => `<path d="M23 42h54v36H23z" fill="${g}"/>`,
};
const TRIKOT = {   // bekannte Muster; alle anderen Vereine bekommen eines, das zu ihrem Namen immer gleich bleibt
  stuttgart: 'ring', hsv: 'glatt', bayern: 'glatt', dortmund: 'glatt', gladbach: 'glatt', 'msv-duisburg': 'quer', 'vfb-stuttgart-ii': 'ring', 'hertha-bsc': 'streifen', barcelona: 'streifen', 'inter-mailand': 'streifen', 'ac-mailand': 'streifen',
  juventus: 'streifen', 'atletico-madrid': 'streifen', 'real-madrid': 'glatt', liverpool: 'glatt', 'manchester-city': 'glatt', neapel: 'glatt', arsenal: 'glatt', sporting: 'quer', galatasaray: 'halb', paris: 'glatt',
};
const TORWARTFARBEN = ['#7ed321', '#ff9500', '#b06cf0', '#ffe14d', '#27c4c4'];
/** Trikot von hinten mit großer Rückennummer; Torhüter tragen eine eigene Farbe. */
function trikot(s) {
  const los = [...s.verein.id].reduce((n, z) => n + z.charCodeAt(0), 0), muster = Object.values(TRIKOTMUSTER);
  let [f, g] = s.verein.farben, bild = (TRIKOTMUSTER[TRIKOT[alsDatei(s.verein.name)]] || muster[los % muster.length])(g);
  if (s.pos === 'T') { const frei = TORWARTFARBEN.filter(t => fern(t, f) > 110 && fern(t, g) > 110); f = frei[los % frei.length] || TORWARTFARBEN[0]; g = '#1b1d24'; bild = ''; }
  const hell = istDunkel(f), rand = 'stroke="#1b1d24" stroke-width="2.500" stroke-linejoin="round"';
  return `<svg viewBox="0 0 100 110" aria-hidden="true"><rect width="100" height="110" fill="#cfd6de"/><path d="M23 14L3 40l13 13 7-7zM77 14l20 26-13 13-7-7z" fill="${f}" ${rand}/><path d="M3 40l13 13 4-4L7 35zM97 40L84 53l-4-4 13-14z" fill="${g}"/>
<path d="M23 14l15-6q12 9 24 0l15 6v98H23z" fill="${f}"/>${bild}<path d="M23 14l15-6q12 9 24 0l15 6v98H23z" fill="none" ${rand}/><path d="M38 8q12 9 24 0" fill="none" stroke="${g}" stroke-width="4"/>
<text x="50" y="76" text-anchor="middle" font-size="44" font-weight="800" font-style="normal" fill="${hell ? '#fff' : '#1b1d24'}" stroke="${hell ? '#1b1d24' : '#fff'}" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${s.nr || ''}</text></svg>`;
}
const keinFoto = new Set();
const fotoPfad = id => `bilder/spieler/${id}.jpg`;
/** Setzt nach dem Einfügen die Fotos über die gezeichneten Trikots, sofern Dateien da sind. */
function fotosLaden(ziel) {
  if (location.protocol === 'blob:' || location.protocol === 'about:') return;
  ziel.querySelectorAll('[data-foto]').forEach(el => {
    const id = el.dataset.foto;
    if (keinFoto.has(id) || (spieler[id] && spieler[id].ausland)) return;   // Fotos gibt es nur für die Bundesliga
    const bild = new Image();
    bild.onload = () => el.replaceChildren(bild);
    bild.onerror = () => keinFoto.add(id);
    bild.alt = '';
    bild.src = fotoPfad(id);
  });
}
// ---------- Fotos in den Canvas-Spielen ----------
const nachname = s => s.name.split(' ').slice(1).join(' ') || s.name;
const fotoBilder = {};
/** Runde Plakette mit Foto; solange keines da ist, Trikotring mit Rückennummer. */
function plakette(c, s, x, y, r, rand = '#fff', name = false) {
  let bild = fotoBilder[s.id];
  if (!bild) { bild = fotoBilder[s.id] = new Image(); bild.src = fotoPfad(s.id); }
  kreis(c, x, y, r + Math.max(2, r * .09), rand);
  if (bild.complete && bild.naturalWidth) {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
    c.drawImage(bild, 0, 0, bild.naturalWidth, bild.naturalWidth, x - r, y - r, r * 2, r * 2);
    c.restore();
  } else { kreis(c, x, y, r, '#fff'); c.fillStyle = '#e2001a'; c.fillRect(x - r * .92, y - r * .38, r * 1.84, r * .76); schreibe(c, s.nr, x, y + 1, r * .8, '#fff', 'center', 800); }
  if (name) {
    c.font = `700 24px ${SCHRIFT}`;
    const b = c.measureText(nachname(s)).width + 24;
    const m = klemme(x, b / 2 + 4, B - b / 2 - 4); // lange Namen bleiben im Bild
    c.fillStyle = '#1b1d24'; c.fillRect(m - b / 2, y + r + 2, b, 34); schreibe(c, nachname(s), m, y + r + 20, 24);
  }
}
/** Gemischte VfB-Spieler für die gewünschten Positionen, z. B. 'MS'. */
const vfbElf = positionen => mische(vereine.vfb.spieler.filter(s => positionen.includes(s.pos)));

const TITEL = { W: 'Weltmeister', C: 'Champions-League-Sieger', E: 'Europa-League-Sieger', M: 'Deutscher Meister', P: 'DFB-Pokalsieger', Z: 'Meister der 2. Bundesliga', U: 'U21-Europameister', K: 'Bundesliga-Torschützenkönig' };

/** Lebenslauf als HTML, zusammengesetzt aus den Daten. */
function lebenslauf(s) {
  const p = s.profil, geb = s.geb ? `, geboren am ${s.geb.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}, ${alter(s)} Jahre alt` : '';
  const kopfzeile = `<p>${POSITION[s.pos]}${s.nr ? `, Nummer ${s.nr}` : ''} bei ${s.verein.name}${geb}.</p>`;
  if (!p) return kopfzeile + `<p>Bundesliga-Tore 2025/26: ${s.tore25 || 0}</p><p class="leise">Einen ausführlichen Lebenslauf gibt es für ihn noch nicht.</p>`;
  const liste = (titel, punkte) => punkte.length ? `<h4>${titel}</h4><ul>${punkte.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
  return kopfzeile + `<p>Nation: ${p.nation}</p><table class="fakten"><tr><th></th><th>Spiele</th><th>Tore</th></tr>
    <tr><td>Bundesliga 2025/26</td><td>${p.spiele25}</td><td>${p.tore25}</td></tr><tr><td>Bundesliga gesamt</td><td>${p.spiele}</td><td>${p.tore}</td></tr>
    ${p.laender ? `<tr><td>Für Deutschland</td><td>${p.laender}</td><td>${p.laenderTore}</td></tr>` : ''}</table>` +
    liste('Titel', p.titel.map(([t, n]) => `${TITEL[t]}${n > 1 ? `, ${n}-mal` : ''}`)) +
    liste('Vereine in Deutschland', p.stationen.map(x => `${!x.bis ? `seit ${x.von}` : x.bis === x.von ? x.von : `${x.von} bis ${x.bis}`}: ${x.name}`));
}
const portrait = s => `<div class="foto" data-foto="${s.id}">${trikot(s)}</div>`;
