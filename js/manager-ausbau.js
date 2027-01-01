'use strict';
// Liga-Manager: Vereinsgelände ausbauen, Alter der Spieler, eigener Nachwuchs

/** Je Anlage fünf Stufen. preis[i] = Ausbau von Stufe i+1 auf i+2 in Mio. */
const ANLAGEN = {
  stadion: { name: 'Stadion', preis: [15, 30, 50, 80], wirkt: s => `${[30, 45, 60, 75, 90][s - 1]}.000 Plätze, ${mgr.geld(.9 + (s - 1) * .3)} Eintritt je Heimspiel` },
  platz: { name: 'Trainingsplätze', preis: [12, 24, 40, 60], wirkt: s => `${2 + s} Trainingseinheiten nach jedem Spiel` },
  shop: { name: 'Fanshop', preis: [8, 16, 28, 45], wirkt: s => s === 1 ? 'Nur ein kleiner Stand, noch keine Einnahmen' : `${mgr.geld((s - 1) * .2)} nach jedem Spiel` },
  reha: { name: 'Fitnessraum', preis: [6, 12, 20, 32], wirkt: s => `Pause bringt ${20 + s * 4} Fitness zurück` },
  jugend: { name: 'Jugendinternat', preis: [8, 16, 26, 40], wirkt: s => `Jede Saison ein Talent mit Stärke um ${57 + s * 3}` },
};
const VORNAMEN = 'Ben|Emil|Noah|Luis|Karim|Theo|Mats|Jonas|Milan|Elias|Finn|Samu|Leo|Anton|Malik|Oskar|Tim|Nico|Yusuf|Paul'.split('|');
const NACHNAMEN = 'Häberle|Pfleiderer|Öztürk|Schwab|Maier|Kovač|Bäuerle|Diallo|Rapp|Eberle|Nowak|Weidner|Schäufele|Costa|Binder|Klotz|Hägele|Santos|Vogt|Lindner'.split('|');

const ausbau = {
  stufe: (st, a) => (st.anlagen || {})[a] || 1,
  eintritt: st => .9 + (ausbau.stufe(st, 'stadion') - 1) * .3,
  fanartikel: st => (ausbau.stufe(st, 'shop') - 1) * .2 * mgr.stufengeld(st),
  einheiten: st => 2 + ausbau.stufe(st, 'platz'),
  einheitenMax: st => 10 + 2 * ausbau.stufe(st, 'platz'),
  erholung: st => 20 + 4 * ausbau.stufe(st, 'reha'),
  preis(st, a) { const p = ANLAGEN[a].preis[ausbau.stufe(st, a) - 1]; return p && Math.round(p * mgr.stufengeld(st) * 10) / 10; },   // undefined = fertig ausgebaut; in unteren Ligen billiger
  baue(st, a) {
    const p = ausbau.preis(st, a);
    if (p === undefined || p > st.geld) return false;
    st.geld -= p; st.anlagen[a] = ausbau.stufe(st, a) + 1;
    return true;
  },

  // ---------- Alter ----------
  /** Alter im Spiel: jede Saison ein Jahr mehr. Unbekannt = 25. */
  alter(st, id) {
    const s = eigene[id] || st.talente[id];
    if (s) return (s.alter || 18) + st.saison - (st.seit[id] || st.saison);
    return (alter(spieler[id]) ?? 25) + st.saison - 1;
  },
  /** Junge Spieler sind teurer als gleich starke alte. */
  preisfaktor: a => a <= 19 ? 1.6 : a <= 21 ? 1.45 : a <= 23 ? 1.25 : a <= 27 ? 1.05 : a <= 29 ? .85 : a <= 31 ? .6 : a <= 33 ? .4 : .22,
  /** Ab der zweiten Saison hören Spieler mit 39 Jahren auf. */
  zuAlt: (st, id) => st.saison > 1 && ausbau.alter(st, id) >= 39,
  lerntempo: a => a <= 21 ? 2 : 1,
  /** So viele Punkte kann ein Wert durch Training höchstens steigen. */
  spielraum: a => a <= 21 ? 20 : a <= 25 ? 15 : a <= 29 ? 10 : a <= 32 ? 5 : 2,
  entwicklung: a => a <= 21 ? 'lernt doppelt so schnell' : a <= 25 ? 'kann noch viel lernen' : a <= 29 ? 'im besten Alter' : a <= 32 ? 'lernt nur noch wenig' : 'baut langsam ab',

  /** Zum Saisonwechsel: Junge werden von allein besser, Ältere bauen ab, das Internat bringt ein Talent. */
  jahreswechsel(st) {
    const bericht = { besser: [], schlechter: [], ende: [], weg: [], talent: null };
    // Wer sehr unzufrieden ist, geht von sich aus
    for (const id of st.kader.filter(i => !eigene[i] && mgr.laune(st, i) < 12).sort((x, y) => mgr.laune(st, x) - mgr.laune(st, y)).slice(0, 2)) {
      const rest = st.kader.filter(i => i !== id);
      if (rest.length < 16 || !rest.some(i => mgr.spieler(st, i).pos === 'T')) continue;
      const an = transfer.abnehmer(st, mgr.staerke(st, id), st.verein);
      bericht.weg.push([mgr.spieler(st, id).name, an]);
      transfer.gib(st, id, an, mgr.wert(st, id) * .9);
    }
    for (const id of [...st.kader]) {
      const tor = st.kader.filter(i => mgr.spieler(st, i).pos === 'T');
      if (eigene[id] || !ausbau.zuAlt(st, id) || st.kader.length <= 14 || (tor.length === 1 && tor[0] === id)) continue;
      st.kader = st.kader.filter(i => i !== id);
      bericht.ende.push(mgr.spieler(st, id).name);
    }
    for (const id of st.kader) {
      const a = ausbau.alter(st, id), platz = mgr.heimat(mgr.spieler(st, id)), wichtig = Object.keys(GEWICHT[platz]), plus = st.plus[id] ||= {}, vorher = mgr.staerke(st, id);
      if (a <= 21) for (const k of wichtig) { if (mgr.werte(st, id)[k] < 92) plus[k] = (plus[k] || 0) + ganz(0, 2); }
      else if (a >= 31) for (const k of new Set([...wichtig, 'tempo'])) plus[k] = (plus[k] || 0) - ganz(0, a >= 34 ? 3 : 2);
      const d = mgr.staerke(st, id) - vorher;
      if (d) bericht[d > 0 ? 'besser' : 'schlechter'].push([id, d]);
    }
    bericht.talent = ausbau.talent(st);
    st.kader.push(bericht.talent);
    return bericht;
  },
  talent(st) {
    const id = `talent-${st.saison}-${ganz(1000, 9999)}`, pos = eins(['A', 'M', 'S', 'M', 'A', 'S', 'T']), ziel = 57 + 3 * ausbau.stufe(st, 'jugend') + ganz(-2, 3), werte = {};
    for (const k in WERTE) werte[k] = klemme(ziel + TYP[pos][k] + ganz(-4, 4), 8, 90);
    const fehlt = ziel - mgr.summe(werte, pos);
    for (const k in GEWICHT[pos]) werte[k] = Math.round(werte[k] + fehlt);
    st.talente[id] = { name: `${eins(VORNAMEN)} ${eins(NACHNAMEN)}`, nr: ganz(40, 99), pos, alter: ganz(16, 18), werte, aussehen: { haut: eins(HAUTFARBEN), haar: eins(HAARFARBEN.slice(0, 5)), frisur: eins(Object.keys(FRISUREN)) } };
    st.seit[id] = st.saison;
    return id;
  },
};

/** Zeichnung vom Vereinsgelände; jede Anlage wächst mit ihrer Stufe. */
function gelaende(st) {
  const n = a => ausbau.stufe(st, a), [f, g] = mgr.verein(st, st.verein).farben, teile = [];
  const r = (x, y, b, h, farbe) => teile.push(`<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="${farbe}"/>`);
  const fenster = (x, y, sp, z) => { for (let i = 0; i < sp * z; i++) r(x + i % sp * 13, y + Math.floor(i / sp) * 14, 8, 8, '#ffe9a0'); };
  // Stadion: mit jeder Stufe höhere Ränge, ab Stufe 3 Flutlicht, ab Stufe 5 ein Dach
  const s = n('stadion'), h = 22 + s * 15;
  if (s > 2) [160, 400].forEach(x => { r(x - 2, 150 - h - 42, 5, h + 42, '#5c6370'); r(x - 13, 150 - h - 52, 27, 12, '#fff7c9'); });
  for (let i = 0; i < s; i++) teile.push(`<path d="M${175 - i * 9} ${150 - i * 15}h${210 + i * 18}v-15h-${210 + i * 18}z" fill="${i % 2 ? g : f}" stroke="#1b1d24" stroke-width="1.500"/>`);
  if (s > 4) teile.push(`<path d="M122 ${150 - h - 4}h316l-18-14H140z" fill="#e7eaee" stroke="#1b1d24" stroke-width="2"/>`);
  r(175, 150, 210, 34, '#2f9a4e'); teile.push('<path d="M280 150v34M175 150h210v34H175z" stroke="#fff" stroke-width="2" fill="none"/>');
  // Trainingsplätze
  for (let i = 0; i < n('platz'); i++) teile.push(`<rect x="${14 + i * 56}" y="206" width="50" height="30" fill="#2f9a4e" stroke="#fff" stroke-width="2"/><path d="M${39 + i * 56} 206v30" stroke="#fff" stroke-width="1.500"/>`);
  // Fanshop, Fitnessraum, Jugendinternat
  const haus = (x, y, b, stock, dach) => { r(x, y - stock * 18, b, stock * 18, '#f3efe6'); teile.push(`<path d="M${x - 4} ${y - stock * 18}h${b + 8}l-8-12H${x + 4}z" fill="${dach}" stroke="#1b1d24" stroke-width="1.500"/>`); fenster(x + 7, y - stock * 18 + 5, Math.floor((b - 6) / 13), stock); };
  haus(16, 184, 34 + n('shop') * 16, 1 + Math.floor(n('shop') / 3), '#e2001a');
  haus(470, 184, 34 + n('reha') * 15, 1 + Math.floor(n('reha') / 3), '#1c4fb7');
  haus(330, 240, 60 + n('jugend') * 34, 1 + Math.floor(n('jugend') / 4), '#d98a00');
  return `<svg class="gelaende" viewBox="0 0 600 250" role="img" aria-label="Dein Vereinsgelände"><rect width="600" height="250" fill="#9ad6f0"/><rect y="140" width="600" height="110" fill="#6fbf73"/>${teile.join('')}</svg>`;
}
