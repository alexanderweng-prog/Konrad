'use strict';
// VfB-Manager, Teil 1: Regeln. Spielwerte, Stärke, Müdigkeit, Training, Liga und Transfers – ohne Anzeige.
// Alle Spielwerte sind ausgedacht. Eigene Spieler liegen in speicher 'eigene', der Verein des Spielstands in st.verein.

const FORMATIONEN = {
  '4-4-2': 'T A A A A M M M M S S', '4-3-3': 'T A A A A M M M S S S', '4-5-1': 'T A A A A M M M M M S',
  '3-5-2': 'T A A A M M M M M S S', '3-4-3': 'T A A A M M M M S S S',
};
const TAKTIK = { defensiv: [-4, 5], ausgeglichen: [0, 0], offensiv: [5, -4] };
const WERTE = { schuss: 'Schuss', dribbling: 'Dribbling', pass: 'Passen', abwehr: 'Verteidigung', kopfball: 'Kopfball', tempo: 'Tempo', halten: 'Halten' };
/** Was auf einer Position zählt. Die Stärke ist der Durchschnitt mit diesen Gewichten. */
const GEWICHT = {
  T: { halten: .85, tempo: .1, pass: .05 },
  A: { abwehr: .45, kopfball: .25, tempo: .15, pass: .15 },
  M: { pass: .35, dribbling: .25, abwehr: .15, schuss: .1, tempo: .15 },
  S: { schuss: .4, dribbling: .2, tempo: .2, kopfball: .2 },
};
/** Typische Abweichungen je Position, damit ein Verteidiger besser verteidigt als schießt. */
const TYP = {
  T: { halten: 0, schuss: -40, dribbling: -34, pass: -14, abwehr: -30, kopfball: -26, tempo: -16 },
  A: { halten: -56, schuss: -20, dribbling: -12, pass: -5, abwehr: 5, kopfball: 4, tempo: -2 },
  M: { halten: -58, schuss: -5, dribbling: 3, pass: 5, abwehr: -7, kopfball: -10, tempo: 0 },
  S: { halten: -60, schuss: 4, dribbling: 1, pass: -9, abwehr: -32, kopfball: -2, tempo: 1 },
};
const eigene = speicher.lies('eigene', {});      // selbst erstellte Spieler: id -> { name, nr, pos, werte, aussehen }
const eigeneSichern = () => speicher.schreib('eigene', eigene);
const grundwerte = new Map();

const mgr = {
  geld: x => `${x.toFixed(1).replace('.', ',')} Mio.`,
  verein: (st, id) => id === 'eigen' ? st.eigen : vereine[id] || EUROPA_TEAMS[id],
  /** Spieler mit allem, was die Anzeige braucht; eigene Spieler gehören zum Verein des Spielstands. */
  spieler: (st, id) => eigene[id] ? { ...eigene[id], id, eigen: true, verein: mgr.verein(st, st.verein) } : spieler[id],
  gibtEs: id => !!(eigene[id] || spieler[id]),
  heimat: s => s.pos === 'X' ? 'M' : s.pos,
  summe: (werte, platz) => Object.entries(GEWICHT[platz]).reduce((n, [k, g]) => n + werte[k] * g, 0),

  /** Grundwerte eines echten Spielers: aus Stärke und Position, mit fester persönlicher Note. */
  grund(id) {
    if (eigene[id]) return eigene[id].werte;
    if (grundwerte.has(id)) return grundwerte.get(id);
    const s = spieler[id], platz = mgr.heimat(s), w = {};
    let h = [...id].reduce((n, z) => (n * 33 + z.charCodeAt(0)) >>> 0, 5);
    for (const k in WERTE) { h = (h * 1103515245 + 12345) >>> 0; w[k] = s.staerke + TYP[platz][k] + (h >>> 16) % 11 - 5; }
    const fehlt = s.staerke - mgr.summe(w, platz);
    for (const k in WERTE) w[k] = klemme(Math.round(w[k] + (GEWICHT[platz][k] ? fehlt : 0)), 5, 96);
    grundwerte.set(id, w);
    return w;
  },
  werte(st, id) {
    const w = { ...mgr.grund(id) }, plus = st.plus[id];
    for (const k in plus) w[k] = Math.min(99, w[k] + plus[k]);
    return w;
  },
  /** Stärke auf einem Platz ohne Müdigkeit. Voll nur auf der eigenen Position. */
  staerkeAuf(st, id, platz) {
    const heim = mgr.heimat(mgr.spieler(st, id)), w = mgr.werte(st, id), eigen = mgr.summe(w, heim);
    return platz === heim ? eigen : Math.min(mgr.summe(w, platz) - 4, eigen - 6);
  },
  staerke: (st, id) => Math.round(mgr.staerkeAuf(st, id, mgr.heimat(mgr.spieler(st, id)))),
  fit: (st, id) => st.fit[id] ?? 100,
  /** Was ein Spieler gerade wirklich bringt: Stärke auf dem Platz mal Fitness. */
  leistung: (st, id, platz) => mgr.staerkeAuf(st, id, platz) * (.75 + .25 * mgr.fit(st, id) / 100),
  wert: (st, id) => Math.round(25 * 1.13 ** (mgr.staerke(st, id) - 50)) / 100,       // Marktwert in Mio.

  /** Neuer Spielstand: mit dem VfB oder mit einem eigenen Verein, der den Tabellenletzten ersetzt. */
  neu(eigenerVerein) {
    const st = { verein: 'vfb', geld: 10, saison: 0, titel: 0, euroTitel: 0, plus: {}, formation: '4-4-2', taktik: 'ausgeglichen' };
    if (eigenerVerein) {
      const letzter = [...ligen[0].vereine].sort((a, b) => a.tab[0] - b.tab[0])[0];
      Object.assign(st, { verein: 'eigen', eigen: eigenerVerein, ersetzt: letzter.id, geld: 20 });
      const topf = mische(Object.values(spieler).filter(s => s.verein.id !== 'vfb' && s.staerke >= 66 && s.staerke <= 75));
      st.kader = [['T', 2], ['A', 7], ['M', 7], ['S', 4]].flatMap(([p, n]) => topf.filter(s => s.pos === p).slice(0, n).map(s => s.id));
    } else st.kader = vereine.vfb.spieler.map(s => s.id);
    return mgr.neueSaison(st);
  },
  /** Ältere Spielstände ergänzen und den Kader mit den eigenen Spielern abgleichen. */
  auffrischen(st) {
    st.verein ||= 'vfb'; st.plus ||= {}; st.serie ||= {}; st.einheiten ??= 6; st.euroTitel ||= 0;
    if (!st.europa && st.saison === 1 && st.tag < 20) st.europa = europa.neu(st, 'CL');
    const vorher = st.kader.length;
    st.kader = st.kader.filter(mgr.gibtEs);
    for (const id in eigene) if (!st.kader.includes(id)) st.kader.push(id);
    st.markt = st.markt.filter(mgr.gibtEs);
    if (st.kader.length < vorher || st.elf.some(id => !st.kader.includes(id))) mgr.beste(st);
    return st;
  },
  vereineIn: st => ligen[0].vereine.map(v => v.id === st.ersetzt ? 'eigen' : v.id),
  neueSaison(alt) {
    const platz = alt.saison ? mgr.rangliste(alt).find(z => z.wir).platz : 1;
    const st = { ...alt, saison: alt.saison + 1, tag: 0, einheiten: 8, fit: {}, serie: {}, elf: [], markt: [], ergebnisse: [], letzte: null };
    for (const id in eigene) if (!st.kader.includes(id)) st.kader.push(id);
    const ids = mgr.vereineIn(st);
    st.tabelle = Object.fromEntries(ids.map(v => [v, { sp: 0, pkt: 0, tore: 0, gegen: 0 }]));
    st.plan = mgr.spielplan(mische(ids));
    st.europa = platz <= 4 ? europa.neu(st, 'CL') : platz <= 6 ? europa.neu(st, 'EL') : null;
    mgr.beste(st); mgr.neuerMarkt(st);
    return st;
  },
  /** Jeder gegen jeden, Hin- und Rückrunde (Kreisverfahren). */
  spielplan(ids) {
    const n = ids.length, runden = [];
    for (let r = 0; r < n - 1; r++) {
      const kreis = [ids[0], ...ids.slice(1).map((_, i, a) => a[(i + r) % a.length])];
      runden.push(Array.from({ length: n / 2 }, (_, i) => (r + i) % 2 ? [kreis[i], kreis[n - 1 - i]] : [kreis[n - 1 - i], kreis[i]]));
    }
    return [...runden, ...runden.map(t => t.map(([a, b]) => [b, a]))];
  },
  /** Beste Elf für die gewählte Aufstellung; müde Spieler bekommen von selbst eine Pause. */
  beste(st) {
    const plaetze = FORMATIONEN[st.formation].split(' '), vergeben = new Set(), elf = Array(plaetze.length).fill(null);
    const paare = st.kader.flatMap(id => ['T', 'A', 'M', 'S'].map(p => [mgr.leistung(st, id, p), id, p])).sort((a, b) => b[0] - a[0]);
    for (const [, id, p] of paare) {
      const i = vergeben.has(id) ? -1 : plaetze.findIndex((x, n) => x === p && !elf[n]);
      if (i >= 0) { elf[i] = id; vergeben.add(id); }
    }
    st.elf = elf;
  },
  neuerMarkt(st) {
    const drin = new Set(st.kader), alle = Object.values(spieler).filter(s => !drin.has(s.id));
    const bezahlbar = mische(alle.filter(s => mgr.wert(st, s.id) <= st.geld)).sort((a, b) => b.staerke - a.staerke);
    // ein paar bezahlbare gute, dazu zufällige aus der ganzen Liga
    st.markt = [...new Set([...mische(bezahlbar.slice(0, 40)).slice(0, 4), ...mische(alle.filter(s => s.staerke > 68)).slice(0, 5)].map(s => s.id))];
  },

  // ---------- Training ----------
  HOECHSTENS: 15,          // so viel kann ein Wert durch Training steigen
  kannTrainieren: (st, id, k) => st.einheiten > 0 && ((st.plus[id] || {})[k] || 0) < mgr.HOECHSTENS && mgr.werte(st, id)[k] < 95 && mgr.fit(st, id) > 43,
  /** Eine Einheit für einen Wert: junge Spieler lernen doppelt so schnell. Training macht etwas müde. */
  trainiere(st, id, k) {
    if (!mgr.kannTrainieren(st, id, k)) return false;
    const s = mgr.spieler(st, id), jung = !s.eigen && s.geb && alter(s) <= 21, plus = st.plus[id] ||= {};
    plus[k] = Math.min(mgr.HOECHSTENS, (plus[k] || 0) + (jung ? 2 : 1));
    st.fit[id] = mgr.fit(st, id) - 3; st.einheiten--;
    return true;
  },
  erhole(st, id) { if (!st.einheiten || mgr.fit(st, id) >= 100) return false; st.fit[id] = Math.min(100, mgr.fit(st, id) + 25); st.einheiten--; return true; },
  /** Der Trainer verteilt alle Einheiten: wichtigster Wert der jeweils schwächsten Stammspieler. */
  trainerHilft(st) {
    const plaetze = FORMATIONEN[st.formation].split(' ');
    for (let i = 0; st.einheiten && i < 40; i++) {
      const wahl = st.elf.map((id, n) => ({ id, p: plaetze[n], l: mgr.staerkeAuf(st, id, plaetze[n]) })).sort((a, b) => a.l - b.l)
        .flatMap(({ id, p }) => Object.entries(GEWICHT[p]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => [id, k])).find(([id, k]) => mgr.kannTrainieren(st, id, k));
      if (!wahl) return;
      mgr.trainiere(st, ...wahl);
    }
  },

  // ---------- Spiele ----------
  teamwert(st, v) {
    if (v !== st.verein) { const w = EUROPA_TEAMS[v] ? EUROPA_TEAMS[v].wert : 61 + vereine[v].tab[0] * .45; return [w, w]; }
    const plaetze = FORMATIONEN[st.formation].split(' '), [ta, td] = TAKTIK[st.taktik];
    const summe = gew => { let s = 0, g = 0; st.elf.forEach((id, i) => { const w = gew[plaetze[i]]; s += mgr.leistung(st, id, plaetze[i]) * w; g += w; }); return s / g; };
    const zahl = p => plaetze.filter(x => x === p).length;
    return [summe({ T: 0, A: .4, M: 1, S: 1.6 }) + ta + (zahl('S') - 2) * 1.5 - 2, summe({ T: 2, A: 1.5, M: .8, S: .1 }) + td + (zahl('A') - 4) * 1.5 - 2];
  },
  poisson(l) { let k = 0, p = Math.exp(-l); for (let s = p, u = Math.random(); u > s && k < 9;) { k++; p *= l / k; s += p; } return k; },
  spiele(st, heim, gast, neutral) {
    const [ha, hd] = mgr.teamwert(st, heim), [ga, gd] = mgr.teamwert(st, gast);
    return [mgr.poisson((neutral ? 1.45 : 1.6) * Math.exp((ha - gd) / 16)), mgr.poisson((neutral ? 1.45 : 1.3) * Math.exp((ga - hd) / 16))];
  },
  bucheTabelle(tabelle, h, g, a, b) {
    for (const [v, t, k] of [[h, a, b], [g, b, a]]) { const z = tabelle[v]; z.sp++; z.tore += t; z.gegen += k; z.pkt += t > k ? 3 : t === k ? 1 : 0; }
  },
  /** Nach jedem Spiel: Wer oft hintereinander spielt, wird immer schneller müde. Wer pausiert, erholt sich. */
  ermuede(st) {
    for (const id of st.kader) {
      const dabei = st.elf.includes(id), serie = st.serie[id] = dabei ? (st.serie[id] || 0) + 1 : 0;
      st.fit[id] = klemme(mgr.fit(st, id) + (dabei ? -(ganz(3, 6) + Math.min(serie - 1, 6)) : 24), 40, 100);
    }
  },
  /** Bucht unser Spiel: Geld, Müdigkeit, Trainingseinheiten. */
  abrechnen(st, { h, g, a, b }, faktor = 1) {
    const heim = h === st.verein, wir = heim ? a : b, die = heim ? b : a;
    const praemie = ((heim ? .9 : .4) + (wir > die ? .9 : wir === die ? .3 : 0)) * faktor;
    st.geld += praemie; st.einheiten = Math.min(12, st.einheiten + 3);
    mgr.ermuede(st);
    return { h, g, a, b, heim, wir, die, praemie };
  },
  /** Spielt den ganzen Spieltag und gibt unser Spiel zurück. */
  spieltag(st) {
    let unser;
    st.ergebnisse = st.plan[st.tag].map(([h, g]) => {
      const [a, b] = mgr.spiele(st, h, g);
      mgr.bucheTabelle(st.tabelle, h, g, a, b);
      if (h === st.verein || g === st.verein) unser = { h, g, a, b };
      return [h, g, a, b];
    });
    st.tag++;
    const ergebnis = mgr.abrechnen(st, unser);
    mgr.neuerMarkt(st);
    return ergebnis;
  },
  sortiere: (st, tabelle) => Object.entries(tabelle).map(([id, z]) => ({ id, name: mgr.verein(st, id).name, wir: id === (st.verein || 'vfb'), ...z }))
    .sort((a, b) => b.pkt - a.pkt || (b.tore - b.gegen) - (a.tore - a.gegen) || b.tore - a.tore).map((z, i) => ({ ...z, platz: i + 1 })),
  rangliste: st => mgr.sortiere(st, st.tabelle),
};
