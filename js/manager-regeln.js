'use strict';
// Liga-Manager, Teil 1: Regeln. Spielwerte, Stärke, Müdigkeit, Training, Liga und Transfers – ohne Anzeige.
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

/** Prämie am Saisonende in Mio., je nach Platz 1 bis 18. */
const LIGA_PRAEMIEN = [30, 26, 23, 20, 17, 15, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 3];

const mgr = {
  geld: x => `${x.toFixed(1).replace('.', ',')} Mio.`,
  verein: (st, id) => id === 'eigen' ? st.eigen : vereine[id] || EUROPA_TEAMS[id],
  /** Spieler mit allem, was die Anzeige braucht; eigene Spieler gehören zum Verein des Spielstands. */
  spieler(st, id) { const s = eigene[id] || st.talente[id]; return s ? { ...s, id, eigen: true, verein: mgr.verein(st, st.verein) } : spieler[id]; },
  gibtEs: (st, id) => !!(eigene[id] || st.talente[id] || spieler[id]),
  heimat: s => s.pos === 'X' ? 'M' : s.pos,
  summe: (werte, platz) => Object.entries(GEWICHT[platz]).reduce((n, [k, g]) => n + werte[k] * g, 0),

  /** Grundwerte eines echten Spielers: aus Stärke und Position, mit fester persönlicher Note. */
  grund(st, id) {
    if (eigene[id] || st.talente[id]) return (eigene[id] || st.talente[id]).werte;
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
    const w = { ...mgr.grund(st, id) }, plus = st.plus[id];
    for (const k in plus) w[k] = klemme(w[k] + plus[k], 5, 99);
    return w;
  },
  /** Stärke auf einem Platz ohne Müdigkeit. Voll nur auf der eigenen Position. */
  staerkeAuf(st, id, platz) {
    const heim = mgr.heimat(mgr.spieler(st, id)), w = mgr.werte(st, id), eigen = mgr.summe(w, heim);
    return platz === heim ? eigen : Math.min(mgr.summe(w, platz) - 4, eigen - 6);
  },
  staerke: (st, id) => Math.round(mgr.staerkeAuf(st, id, mgr.heimat(mgr.spieler(st, id)))),
  fit: (st, id) => st.fit[id] ?? 100,
  /** Was ein Spieler gerade wirklich bringt: Stärke auf dem Platz mal Fitness, dazu etwas Laune. */
  leistung: (st, id, platz) => mgr.staerkeAuf(st, id, platz) * (.75 + .25 * mgr.fit(st, id) / 100) * (.96 + .05 * mgr.laune(st, id) / 100),
  /** Zufriedenheit von 0 bis 100. Wer spielt und gewinnt, ist froh. Selbst erfundene Spieler sind es immer. */
  laune: (st, id) => eigene[id] ? 90 : st.laune[id] ?? 70,
  /** So viele Spiele fehlt er noch. */
  verletzt: (st, id) => st.verletzt[id] || 0,
  /** Marktwert in Mio.: Stärke und Alter zählen. */
  wert: (st, id) => Math.round(25 * 1.13 ** (mgr.staerke(st, id) - 50) * ausbau.preisfaktor(ausbau.alter(st, id))) / 100,

  /** Leere Felder eines Spielstands. */
  leer: () => ({ wechsel: {}, gespraech: {}, sperre: {}, berichte: [], form: {}, laune: {}, verletzt: {}, verlauf: {} }),
  /** Neuer Spielstand: mit einem Verein aus einer der Ligen (Kürzel) oder einem eigenen Verein (Objekt), der den Letzten ersetzt. */
  neu(wahl = 'vfb') {
    const eigenerVerein = typeof wahl === 'object' && wahl;
    const st = { verein: eigenerVerein ? 'eigen' : wahl, geld: 10, saison: 0, titel: 0, euroTitel: 0, plus: {}, stat: {}, statEuro: {}, koenige: [], talente: {}, seit: {}, anlagen: {}, konkurrenz: 0, formation: '4-4-2', taktik: 'ausgeglichen', ...mgr.leer() };
    if (eigenerVerein) {
      const letzter = ligen[0].vereine.find(v => v.vorjahr[0] === ligen[0].vereine.length);
      Object.assign(st, { eigen: eigenerVerein, ersetzt: letzter.id, geld: 20 });
      const topf = mische(Object.values(spieler).filter(s => !s.ausland && s.verein.id !== 'vfb' && s.staerke >= 66 && s.staerke <= 75));
      st.kader = [['T', 2], ['A', 7], ['M', 7], ['S', 4]].flatMap(([p, n]) => topf.filter(s => s.pos === p).slice(0, n).map(s => s.id));
    } else st.kader = vereine[wahl].spieler.map(s => s.id);
    st.welt = ligawelt.neu(st); st.liga = ligawelt.ligaVon(st.welt, st.verein);
    st.geld *= mgr.stufengeld(st);
    return mgr.neueSaison(st);
  },
  stufengeld: st => STUFENGELD[LIGEN[st.liga].stufe],
  /** Ältere Spielstände ergänzen und den Kader mit den eigenen Spielern abgleichen. */
  auffrischen(st) {
    st.stat ||= {}; st.statEuro ||= {}; st.koenige ||= [];
    st.talente ||= {}; st.seit ||= {}; st.anlagen ||= {}; st.konkurrenz ||= 0;
    st.verein ||= 'vfb'; st.plus ||= {}; st.serie ||= {}; st.einheiten ??= 6; st.euroTitel ||= 0;
    if (st.europa === undefined && st.saison === 1 && st.tag < 20) st.europa = europa.neu(st, 'CL');
    const vorher = st.kader.length;
    for (const [k, v] of Object.entries(mgr.leer())) st[k] ||= v;
    if (!st.welt) {                                                   // Spielstände von vor den anderen Ligen
      st.liga = 'bl1'; st.welt = ligawelt.neu(st); st.welt.bl1.ids = Object.keys(st.tabelle);
      ligawelt.weiter(st); mgr.neuerMarkt(st);
    }
    st.kader = st.kader.filter(id => mgr.gibtEs(st, id));
    // Verein mit früher erfundenen Spielern: durch den echten Kader ersetzen
    const erfunden = id => spieler[id] && spieler[id].ersetzt;
    if (st.kader.some(id => erfunden(id) && spieler[id].verein.id === st.verein)) {
      st.kader = [...new Set([...st.kader.filter(id => !erfunden(id) || spieler[id].verein.id !== st.verein), ...vereine[st.verein].spieler.map(s => s.id)])];
      st.angebot = null;
    }
    mgr.eigeneDazu(st);
    st.markt = st.markt.filter(id => mgr.gibtEs(st, id) && !erfunden(id));
    if (st.kader.length < vorher || st.elf.some(id => !st.kader.includes(id))) mgr.beste(st);
    return st;
  },
  eigeneDazu(st) { for (const id in eigene) { st.seit[id] ??= st.saison; if (!st.kader.includes(id)) st.kader.push(id); } },
  /** Platz der letzten Saison; im ersten Jahr nach Stärke geordnet. */
  vorjahresplatz: st => st.verein === 'eigen' ? 1 : st.liga === 'bl1' ? vereine[st.verein].vorjahr[0] : 1 + LIGEN[st.liga].vereine.filter(v => vereine[v].wert > vereine[st.verein].wert).length,
  /** Prämie am Saisonende: nach Platz, in den unteren Ligen weniger. */
  praemie(st, platz) { const n = Object.keys(st.tabelle).length; return Math.round(LIGA_PRAEMIEN[Math.round((platz - 1) / (n - 1) * 17)] * mgr.stufengeld(st) * 10) / 10; },
  /** Wettbewerb in Europa, für den ein Platz reicht: nur aus den ersten Ligen. */
  europaArt: (st, platz) => LIGEN[st.liga].stufe === 1 ? europa.artFuer(platz) : null,
  neueSaison(alt) {
    const platz = alt.saison ? mgr.rangliste(alt).find(z => z.wir).platz : mgr.vorjahresplatz(alt), art = mgr.europaArt(alt, platz);
    const st = { ...alt, saison: alt.saison + 1, tag: 0, einheiten: 8, bericht: null, fit: {}, serie: {}, verletzt: {}, gespraech: {}, sperre: {}, verlauf: {}, elf: [], ergebnisse: [], letzte: null, markt: alt.markt || [] };
    mgr.eigeneDazu(st);
    if (alt.saison) {
      const [bester] = statistik.beste(alt, 'tore', 1);
      if (bester) st.koenige = [{ saison: alt.saison, name: mgr.spieler(alt, bester[0]).name, verein: statistik.vereinVon(alt, bester[0]), tore: bester[1][1] }, ...alt.koenige].slice(0, 8);
      st.stat = {}; st.statEuro = {};
      st.bericht = ausbau.jahreswechsel(st);
      st.geld += mgr.praemie(alt, platz) + (art ? EUROPA_PRAEMIEN[art].start : 0);
      // Auf- und Abstieg in allen Ligen; gute und schlechte Jahre gleichen sich langsam aus
      const wechsel = alt.wechselBericht || ligawelt.wechsel(alt);
      st.welt = ligawelt.umsetzen(alt, wechsel); st.liga = ligawelt.ligaVon(st.welt, st.verein); st.wechselBericht = null;
      for (const l in st.welt) for (const v of st.welt[l].ids) st.form[v] = Math.round(klemme((st.form[v] || 0) * .6 + Math.random() * 3 - 1.5, -4, 4) * 10) / 10;
      // Wer oft oben steht, bekommt stärkere Gegner; wer unten steht, schwächere
      st.konkurrenz = st.liga !== alt.liga ? 0 : klemme(st.konkurrenz + (platz <= 2 ? 1.2 : platz >= 10 ? -1 : 0), 0, 8);
      for (const id of st.kader) st.laune[id] = Math.round((mgr.laune(st, id) + 70) / 2);
    }
    const ids = st.welt[st.liga].ids;
    st.tabelle = Object.fromEntries(ids.map(v => [v, { sp: 0, pkt: 0, tore: 0, gegen: 0 }]));
    st.plan = mgr.spielplan(ids);
    st.europa = art ? europa.neu(st, art) : null;
    mgr.beste(st); mgr.neuerMarkt(st);
    return st;
  },
  /** Spiele in Runde r, jeder gegen jeden (Kreisverfahren); die zweite Hälfte ist die Rückrunde. */
  paarungen(ids, runde) {
    const n = ids.length, r = runde % (n - 1), kreis = [ids[0], ...ids.slice(1).map((_, i, a) => a[(i + r) % a.length])];
    return Array.from({ length: n / 2 }, (_, i) => (r + i + (runde >= n - 1)) % 2 ? [kreis[i], kreis[n - 1 - i]] : [kreis[n - 1 - i], kreis[i]]);
  },
  spielplan: ids => Array.from({ length: 2 * (ids.length - 1) }, (_, r) => mgr.paarungen(ids, r)),
  /** Beste Elf für die gewählte Aufstellung; müde Spieler bekommen von selbst eine Pause, verletzte fehlen. */
  beste(st) {
    const plaetze = FORMATIONEN[st.formation].split(' '), vergeben = new Set(), elf = Array(plaetze.length).fill(null);
    const gesund = st.kader.filter(id => !mgr.verletzt(st, id)), reicht = gesund.length > 10 && gesund.some(id => mgr.heimat(mgr.spieler(st, id)) === 'T');
    const paare = (reicht ? gesund : st.kader).flatMap(id => ['T', 'A', 'M', 'S'].map(p => [mgr.leistung(st, id, p), id, p])).sort((a, b) => b[0] - a[0]);
    for (const [, id, p] of paare) {
      const i = vergeben.has(id) ? -1 : plaetze.findIndex((x, n) => x === p && !elf[n]);
      if (i >= 0) { elf[i] = id; vergeben.add(id); }
    }
    st.elf = elf;
  },
  neuerMarkt(st) { transfer.neueListe(st); transfer.neuesAngebot(st); },

  // ---------- Training ----------
  kannTrainieren: (st, id, k) => st.einheiten > 0 && ((st.plus[id] || {})[k] || 0) < ausbau.spielraum(ausbau.alter(st, id)) && mgr.werte(st, id)[k] < 95 && mgr.fit(st, id) > 43,
  /** Eine Einheit für einen Wert: junge Spieler lernen doppelt so schnell. Training macht etwas müde. */
  trainiere(st, id, k) {
    if (!mgr.kannTrainieren(st, id, k)) return false;
    const a = ausbau.alter(st, id), plus = st.plus[id] ||= {};
    plus[k] = Math.min(ausbau.spielraum(a), (plus[k] || 0) + ausbau.lerntempo(a));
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
    if (v !== st.verein) { const w = ligawelt.wert(st, v) + st.konkurrenz; return [w, w]; }
    const plaetze = FORMATIONEN[st.formation].split(' ');
    return mgr.kraft(st.formation, st.taktik, st.elf.map((id, i) => mgr.leistung(st, id, plaetze[i])));
  },
  /** [Angriff, Abwehr] einer Elf; leistungen in der Reihenfolge der Plätze. */
  kraft(formation, taktik, leistungen) {
    const plaetze = FORMATIONEN[formation].split(' '), [ta, td] = TAKTIK[taktik];
    const summe = gew => { let s = 0, g = 0; leistungen.forEach((l, i) => { const w = gew[plaetze[i]]; s += l * w; g += w; }); return s / g; };
    const zahl = p => plaetze.filter(x => x === p).length;
    return [summe({ T: 0, A: .4, M: 1, S: 1.6 }) + ta + (zahl('S') - 2) * 1.5 - 2, summe({ T: 2, A: 1.5, M: .8, S: .1 }) + td + (zahl('A') - 4) * 1.5 - 2];
  },
  poisson(l, zahl = Math.random()) { let k = 0, p = Math.exp(-l); for (let s = p, u = zahl; u > s && k < 9;) { k++; p *= l / k; s += p; } return k; },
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
      st.fit[id] = klemme(mgr.fit(st, id) + (dabei ? -(ganz(3, 6) + Math.min(serie - 1, 6)) : ausbau.erholung(st)), 40, 100);
    }
  },
  /** Wer nicht spielt, obwohl er gut genug wäre, wird unzufrieden. */
  stimmung(st, wir, die) {
    const schwaechster = Math.min(...st.elf.map(id => mgr.staerke(st, id)));
    for (const id of st.kader) {
      if (eigene[id]) continue;
      const l = mgr.laune(st, id), spielt = st.elf.includes(id), d = spielt ? 2.5 : mgr.verletzt(st, id) ? 0 : mgr.staerke(st, id) >= schwaechster ? -2.2 : -.6;
      st.laune[id] = Math.round(klemme(l + d + (wir > die ? 1 : wir < die ? -1 : 0) + (65 - l) * .04, 0, 100) * 10) / 10;
    }
  },
  /** Gespräch unter vier Augen: kostet eine Trainingseinheit und hebt die Laune, einmal je Spieltag. */
  rede(st, id) {
    if (!st.einheiten || eigene[id] || (st.geredet || {})[id] === transfer.woche(st)) return false;
    (st.geredet ||= {})[id] = transfer.woche(st); st.einheiten--; st.laune[id] = Math.min(100, mgr.laune(st, id) + 18);
    return true;
  },
  /** Gefahr, sich im nächsten Spiel zu verletzen: klein, aber unter 70 Fitness steigt sie schnell. */
  risiko: (st, id) => .005 + Math.max(0, (70 - mgr.fit(st, id)) / 30) ** 2 * .1,
  /** Nach dem Spiel: Verletzte erholen sich, neue kommen dazu und werden auf dem Platz ersetzt. Gibt die neuen zurück. */
  verletzungen(st) {
    for (const id in st.verletzt) if (!--st.verletzt[id]) delete st.verletzt[id];
    const neu = st.elf.filter(id => Math.random() < mgr.risiko(st, id));
    for (const id of neu) st.verletzt[id] = Math.random() < .2 ? ganz(4, 8) : ganz(1, 3);
    return neu;
  },
  /** Ersetzt Verletzte in der Elf durch den besten gesunden Spieler für den Platz. */
  ersetzeVerletzte(st) {
    const pl = FORMATIONEN[st.formation].split(' ');
    st.elf.forEach((id, i) => {
      if (!mgr.verletzt(st, id)) return;
      const ersatz = st.kader.filter(x => !st.elf.includes(x) && !mgr.verletzt(st, x)).sort((a, b) => mgr.leistung(st, b, pl[i]) - mgr.leistung(st, a, pl[i]))[0];
      if (ersatz) st.elf[i] = ersatz;
    });
  },
  /** Bucht unser Spiel: Geld, Müdigkeit, Laune, Verletzungen, Trainingseinheiten. */
  abrechnen(st, { h, g, a, b }, faktor = 1) {
    const heim = h === st.verein, wir = heim ? a : b, die = heim ? b : a;
    const praemie = ((heim ? ausbau.eintritt(st) : .4) + (wir > die ? .9 : wir === die ? .3 : 0)) * faktor * mgr.stufengeld(st) + ausbau.fanartikel(st);
    st.geld += praemie; st.einheiten = Math.min(ausbau.einheitenMax(st), st.einheiten + ausbau.einheiten(st));
    const ereignisse = statistik.buche(st, h, g, a, b, faktor !== 1), verletzte = mgr.verletzungen(st).map(id => [id, st.verletzt[id]]);
    mgr.stimmung(st, wir, die); mgr.ermuede(st); mgr.ersetzeVerletzte(st);
    return { ereignisse, verletzte, h, g, a, b, heim, wir, die, praemie };
  },
  /** Spielt den ganzen Spieltag und gibt unser Spiel zurück. */
  spieltag(st) {
    let unser;
    st.ergebnisse = st.plan[st.tag].map(([h, g]) => {
      const [a, b] = mgr.spiele(st, h, g);
      mgr.bucheTabelle(st.tabelle, h, g, a, b);
      if (h === st.verein || g === st.verein) unser = { h, g, a, b }; else statistik.buche(st, h, g, a, b);
      return [h, g, a, b];
    });
    st.verlauf[st.tag] = [unser.a, unser.b];
    st.tag++;
    const elf = [...st.elf], ergebnis = { ...mgr.abrechnen(st, unser), elf };
    ligawelt.weiter(st); transfer.andere(st); mgr.neuerMarkt(st);
    return ergebnis;
  },
  sortiere: (st, tabelle) => Object.entries(tabelle).map(([id, z]) => ({ id, name: mgr.verein(st, id).name, wir: id === (st.verein || 'vfb'), ...z }))
    .sort((a, b) => b.pkt - a.pkt || (b.tore - b.gegen) - (a.tore - a.gegen) || b.tore - a.tore).map((z, i) => ({ ...z, platz: i + 1 })),
  rangliste: st => mgr.sortiere(st, st.tabelle),
};
