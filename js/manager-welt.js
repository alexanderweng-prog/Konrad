'use strict';
// Liga-Manager: die Ligawelt. Untere und ausländische Ligen, wo nötig mit erfundenen Spielern, ihre Tabellen, Auf- und Abstieg.
// st.welt: Liga -> { ids: Vereine, runde: gespielte Spieltage, z: Verein -> [Spiele, Tore, Gegentore, Punkte] }; unsere eigene Liga steht in st.tabelle.

const LIGEN = {};                                   // Kürzel -> { id, name, land, stufe, vereine: Kürzel }
const LAENDER = { de: 'Deutschland', en: 'England', es: 'Spanien', it: 'Italien', fr: 'Frankreich' };
/** Einnahmen und Prämien je Spielklasse im Vergleich zur ersten Liga. */
const STUFENGELD = { 1: 1, 2: .5, 3: .3, 4: .2 };
const MEISTERTITEL = { bl1: 'Deutscher Meister', en1: 'Englischer Meister', es1: 'Spanischer Meister', it1: 'Italienischer Meister', fr1: 'Französischer Meister' };
/** [obere, untere Liga, direkte Auf- und Absteiger, danach 'duell' (Relegation) oder 'playoff' (Dritter bis Sechster spielen um einen Platz)] */
const UEBERGAENGE = [['bl1', 'bl2', 2, 'duell'], ['bl2', 'bl3', 2, 'duell'], ['bl3', 'rl', 4, ''], ['en1', 'en2', 2, 'playoff'], ['es1', 'es2', 2, 'playoff'], ['it1', 'it2', 2, 'playoff'], ['fr1', 'fr2', 2, 'duell']];
const VEREINSFARBEN = { w: '#ffffff', r: '#e2001a', s: '#1b1d24', b: '#1c4fb7', h: '#7cc7f0', y: '#ffd21f', g: '#1f8a45', o: '#ff8a00', v: '#6a3fa0', m: '#8a1538', n: '#1c2c5b', p: '#ff5fa8' };
const zweiFarben = k => [...k].map(z => VEREINSFARBEN[z]);
const EUROPA_FARBEN = { Benfica: 'rw', PSV: 'rw', Marseille: 'wh', Brügge: 'bs', Ajax: 'wr', Olympiakos: 'rw', Kopenhagen: 'wb', 'AS Rom': 'my', 'Aston Villa': 'mh', Lyon: 'wr', Betis: 'gw', Lille: 'rn', Porto: 'bw', Feyenoord: 'rw', Fenerbahçe: 'yn', Braga: 'rw', Celtic: 'gw', Rangers: 'bw', Salzburg: 'rw', 'Slavia Prag': 'rw', Midtjylland: 'rs', Basel: 'rb', 'Young Boys': 'ys', Ferencváros: 'gw', 'Maccabi Tel Aviv': 'yb' };
const NAMEN = {
  de: ['Ben|Emil|Noah|Luis|Karim|Theo|Mats|Jonas|Milan|Elias|Finn|Samu|Leo|Anton|Malik|Oskar|Tim|Nico|Yusuf|Paul|Jannis|Robin|Lennart|Marlon|Till', 'Brückner|Petersen|Yıldız|Schwarz|Wegner|Kovač|Hoffmann|Diallo|Rapp|Lorenz|Nowak|Weidner|Friedrich|Mensah|Binder|Klotz|Jansen|Santos|Vogt|Lindner|Kramer|Berisha|Ziegler|Ostermann|Rehm|Aydın|Hübner|Stark|Grote|Falk'],
  en: ['Jack|Harry|Ollie|George|Callum|Ryan|Tyler|Alfie|Josh|Liam|Connor|Marcus|Jayden|Lewis|Owen|Reece|Kieran|Dylan|Aaron|Toby', 'Hughes|Barker|Whitfield|Osei|Turner|Clarke|Doyle|Bennett|Okafor|Pearce|Marsh|Fletcher|Holt|Campbell|Sutton|Byrne|Ashworth|Reid|Nkemba|Lawson|Hargreaves|Price|Griffin|Cole|Webster'],
  es: ['Álex|Pablo|Diego|Hugo|Iker|Marcos|Sergio|Raúl|Adrián|Javi|Nacho|Rubén|Mario|Unai|Dani|Iván|Óscar|Lucas|Jon|Manu', 'Ortega|Molina|Serrano|Vidal|Iglesias|Cabrera|Gallego|Prieto|Lozano|Aguirre|Campos|Rivas|Montero|Castaño|Bravo|Zubiri|Nieto|Peña|Salas|Duarte|Esteban|Roldán|Mendez|Arroyo|Varela'],
  it: ['Luca|Marco|Matteo|Andrea|Davide|Simone|Lorenzo|Riccardo|Nicolò|Giacomo|Federico|Alessio|Tommaso|Stefano|Filippo|Gabriele|Pietro|Daniele|Mattia|Emanuele', 'Ferri|Moretti|Galli|Conte|Marini|Rinaldi|Greco|Villa|Lombardi|Costa|Fontana|Barbieri|Santoro|Mariani|Testa|Grassi|Pellegrino|Sala|Longo|Bruno|Caruso|Ferrara|Monti|Bassi|Orlando'],
  fr: ['Hugo|Lucas|Théo|Enzo|Mathis|Nathan|Yanis|Rayan|Maxime|Clément|Antoine|Ibrahim|Moussa|Kylian|Axel|Bastien|Julien|Romain|Noé|Adama', 'Moreau|Fournier|Girard|Lambert|Traoré|Rousseau|Blanc|Guérin|Diop|Chevalier|Renard|Camara|Perrin|Leroux|Konaté|Masson|Faure|Marchand|Cissé|Picard|Aubert|Roche|Barbier|Sylla|Morel'],
};

/** Liest die Ligen ein, trägt ihre Vereine bei vereine ein und erfindet fehlende Kader. */
function welt(ligaDaten) {
  LIGEN.bl1 = { id: 'bl1', name: 'Bundesliga', land: 'de', stufe: 1, vereine: ligen[0].vereine.map(v => v.id) };
  for (const v of ligen[0].vereine) v.wert = 59 + v.vorjahr[1] * .2;
  const europaeer = Object.fromEntries(Object.values(EUROPA_TEAMS).map(t => [t.name, t]));
  for (const [id, l] of Object.entries(ligaDaten)) {
    LIGEN[id] = {
      id, ...l, vereine: l.vereine.split('|').map(text => {
        if (europaeer[text]) { europaeer[text].land = l.land; return europaeer[text].id; }
        const [, name, farben, wert] = text.match(/^(.+) (\w\w) (\d+)$/), v = { id: alsDatei(name), name, farben: zweiFarben(farben), wert: +wert, land: l.land };
        vereine[v.id] = v;
        return v.id;
      }),
    };
  }
  for (const t of Object.values(EUROPA_TEAMS)) { vereine[t.id] = t; t.farben ||= zweiFarben(EUROPA_FARBEN[t.name]); }
  for (const [id, k] of Object.entries({ ...KADER_BL2, ...KADER_BL3 })) {
    for (const s of erfinde(vereine[id])) s.ersetzt = true;           // die früher erfundenen gibt es nur noch für alte Spielstände
    vereine[id].spieler = kaderLesen(vereine[id], k);
  }
  for (const v of Object.values(vereine)) if (!v.spieler) v.spieler = erfinde(v);
}
/** Ein Kader aus erfundenen Spielern, für denselben Verein immer gleich. */
function erfinde(v) {
  let a = [...v.id].reduce((h, z) => Math.imul(h ^ z.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const rnd = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return (a >>> 8) / 16777216; }, aus = l => l[Math.floor(rnd() * l.length)];
  const [vor, nach] = (NAMEN[v.land] || NAMEN[aus(Object.keys(NAMEN))]).map(t => t.split('|')), namen = new Set();
  return [['T', 2, 1], ['A', 7, 4], ['M', 8, 4], ['S', 5, 2]].flatMap(([pos, zahl, stamm]) => Array.from({ length: zahl }, (_, i) => {
    let name; do name = `${aus(vor)} ${aus(nach)}`; while (namen.has(name));
    namen.add(name);
    const s = {
      id: `${v.id}~${pos}${i}`, nr: pos === 'T' ? [1, 22][i] : namen.size + (namen.size > 21 ? 1 : 0), name, pos, verein: v, ausland: true, erfunden: true,
      geb: new Date(2008 - Math.floor(rnd() * 16), Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 28)),
      staerke: Math.round(v.wert + (i < stamm ? 7 - i * .8 : 1 - (i - stamm) * 1.5) + rnd() * 3 - 1.5),
      aussehen: { haut: aus(HAUTFARBEN), haar: aus(HAARFARBEN.slice(0, 5)), frisur: aus(Object.keys(FRISUREN)) },
    };
    return spieler[s.id] = s;
  }));
}

const ligawelt = {
  /** Zu Beginn oder für alte Spielstände: jeder Verein in seiner Liga. Ein eigener Verein spielt für Paderborn. */
  neu(st) {
    const je = Object.fromEntries(Object.values(LIGEN).map(l => [l.id, [...l.vereine]]));
    if (st.verein === 'eigen') {                                      // Paderborn rutscht eine Liga tiefer, und so weiter
      let runter = st.ersetzt;
      je.bl1 = je.bl1.map(v => v === runter ? 'eigen' : v);
      for (const l of ['bl2', 'bl3', 'rl']) { const letzter = je[l].reduce((a, b) => vereine[b].wert < vereine[a].wert ? b : a); je[l] = je[l].map(v => v === letzter ? runter : v); runter = letzter; }
    }
    return ligawelt.aus(je);
  },
  aus: je => Object.fromEntries(Object.entries(je).map(([l, ids]) => [l, { ids: mische(ids), runde: 0, z: {} }])),
  ligaVon: (w, verein) => Object.keys(w).find(l => w[l].ids.includes(verein)),
  /** Stärke eines Computer-Vereins; Transfers und gute oder schlechte Jahre verändern sie. */
  wert: (st, v) => (v === 'eigen' ? 64 : vereine[v].wert) + (st.form[v] || 0),
  spiele(st, h, g) {
    const d = ligawelt.wert(st, h) - ligawelt.wert(st, g);
    return [mgr.poisson(1.6 * Math.exp(d / 16)), mgr.poisson(1.3 * Math.exp(-d / 16))];
  },
  /** Lässt alle anderen Ligen so weit spielen, wie unsere Saison fortgeschritten ist. */
  weiter(st) {
    const anteil = st.tag / st.plan.length;
    for (const [l, w] of Object.entries(st.welt)) {
      if (l === st.liga || l === 'rl') continue;
      for (const bis = Math.round(anteil * 2 * (w.ids.length - 1)); w.runde < bis; w.runde++) {
        for (const [h, g] of mgr.paarungen(w.ids, w.runde)) {
          const [a, b] = ligawelt.spiele(st, h, g);
          for (const [v, t, k] of [[h, a, b], [g, b, a]]) { const z = w.z[v] ||= [0, 0, 0, 0]; z[0]++; z[1] += t; z[2] += k; z[3] += t > k ? 3 : t === k ? 1 : 0; }
        }
      }
    }
  },
  tabelle(st, l) {
    if (l === st.liga) return mgr.rangliste(st);
    return mgr.sortiere(st, Object.fromEntries(st.welt[l].ids.map(v => { const [sp, tore, gegen, pkt] = st.welt[l].z[v] || [0, 0, 0, 0]; return [v, { sp, tore, gegen, pkt }]; })));
  },
  /** Was ein Tabellenplatz bedeutet: 'auf', 'vielleicht-auf', 'vielleicht-ab', 'ab' oder nichts. */
  zone(l, platz, zahl) {
    const hoch = UEBERGAENGE.find(u => u[1] === l), runter = UEBERGAENGE.find(u => u[0] === l);
    if (hoch && platz <= hoch[2]) return 'auf';
    if (hoch && platz <= (hoch[3] === 'playoff' ? 6 : hoch[3] === 'duell' ? 3 : 0)) return 'vielleicht-auf';
    if (runter && platz > zahl - runter[2] - (runter[3] === 'playoff' ? 1 : 0)) return 'ab';
    if (runter && runter[3] === 'duell' && platz === zahl - runter[2]) return 'vielleicht-ab';
    return '';
  },
  /** Am Saisonende: wer steigt auf, wer steigt ab? Gibt { liga: { meister, auf, ab, duell } } zurück, gerechnet aus Sicht der Liga. */
  wechsel(st) {
    const reihe = Object.fromEntries(Object.keys(st.welt).map(l => [l, l === 'rl' ? mische(st.welt.rl.ids) : ligawelt.tabelle(st, l).map(z => z.id)]));
    const b = Object.fromEntries(Object.keys(reihe).map(l => [l, { meister: l === 'rl' ? null : reihe[l][0], auf: [], ab: [], duell: null }]));
    const wert = v => v === st.verein ? mgr.teamwert(st, v).reduce((x, y) => x + y) / 2 : ligawelt.wert(st, v), siegt = (x, y) => Math.random() < 1 / (1 + Math.exp((wert(y) - wert(x)) / 4)) ? x : y;
    for (const [o, u, n, art] of UEBERGAENGE) {
      // Zweite Mannschaften dürfen nicht aufsteigen, außer du trainierst sie; aus der 3. Liga fällst du nicht heraus
      const hoch = reihe[u].filter(v => v === st.verein || !/ II$/.test(mgr.verein(st, v).name)), tief = [...reihe[o]].reverse().filter(v => u !== 'rl' || v !== st.verein);
      const auf = hoch.slice(0, n), ab = tief.slice(0, n);
      if (art === 'playoff') { auf.push(hoch.slice(2, 6).reduce(siegt)); ab.push(tief[n]); }
      if (art === 'duell') { const s = siegt(tief[n], hoch[n]); b[o].duell = { oben: tief[n], unten: hoch[n], sieger: s }; if (s === hoch[n]) { auf.push(hoch[n]); ab.push(tief[n]); } }
      b[u].auf = auf; b[o].ab = ab;
    }
    return b;
  },
  /** Neue Ligen nach Auf- und Abstieg. */
  umsetzen(st, b) {
    const je = Object.fromEntries(Object.entries(st.welt).map(([l, w]) => [l, w.ids.filter(v => !b[l].auf.includes(v) && !b[l].ab.includes(v))]));
    for (const [o, u] of UEBERGAENGE) { je[o].push(...b[u].auf); je[u].push(...b[o].ab); }
    return ligawelt.aus(je);
  },
};
