'use strict';
// Liga-Manager: Transfers. Transferliste und Abwerben, Verhandeln mit zwei Geboten, Angebote für unsere Spieler, Wechsel zwischen den anderen Vereinen.
// st.markt: Spieler auf der Transferliste, st.wechsel: Spieler -> neuer Verein, st.gespraech/st.sperre: laufende und gescheiterte Verhandlungen

const SPERRE_TAGE = 8, MAX_GEBOTE = 2;
const transfer = {
  /** Zählt Spieltage über Saisons hinweg. */
  woche: st => (st.saison - 1) * 50 + st.tag,
  vereinVon: (st, id) => st.kader.includes(id) || !spieler[id] ? st.verein : st.wechsel[id] || spieler[id].verein.id,
  kader(st, v) {
    if (v === st.verein) return st.kader.filter(id => spieler[id]).map(id => spieler[id]);
    const neu = Object.keys(st.wechsel).filter(id => st.wechsel[id] === v).map(id => spieler[id]).filter(Boolean);
    return [...(vereine[v] ? vereine[v].spieler.filter(s => !st.wechsel[s.id]) : []), ...neu].filter(s => !st.kader.includes(s.id));
  },
  /** Marktwert direkt aus Stärke und Alter, ohne Trainingswerte; schnell genug für lange Listen. */
  preis: (st, s) => Math.round(25 * 1.13 ** (s.staerke - 50) * ausbau.preisfaktor(ausbau.alter(st, s.id))) / 100,
  /** Feste Zufallszahl von 0 bis 1 für einen Spieler in dieser Saison. */
  laune: (st, id) => { let h = st.saison * 7919; for (const z of id) h = (Math.imul(h, 33) + z.charCodeAt(0)) >>> 0; return (h % 1009) / 1009; },

  /** Wie gern käme er? gern, vielleicht oder nein. Es zählt, wie stark wir im Vergleich zu seinem Verein sind. */
  wille(st, id) {
    const wir = mgr.teamwert(st, st.verein).reduce((a, b) => a + b) / 2 - 4, dort = ligawelt.wert(st, transfer.vereinVon(st, id));
    const note = wir - dort + (st.europa && st.europa.art === 'CL' ? 2 : 0) + (st.markt.includes(id) ? 6 : 0) - Math.max(0, spieler[id].staerke - wir - 9) + transfer.laune(st, id) * 8;
    return note >= 4 ? 'gern' : note >= -3 ? 'vielleicht' : 'nein';
  },
  /** Ist er unentschlossen, will er Geld auf die Hand. */
  handgeld: (st, id) => transfer.wille(st, id) === 'vielleicht' ? Math.round(transfer.preis(st, spieler[id]) * 1.5) / 10 : 0,
  /** So viel will sein Verein mindestens. Wer auf der Liste steht, ist billiger; Stammspieler gibt keiner gern her. */
  mindestens(st, id) {
    const wert = transfer.preis(st, spieler[id]), z = Math.random();
    if (st.markt.includes(id)) return wert * (.85 + z * .15);
    const rang = transfer.kader(st, transfer.vereinVon(st, id)).filter(s => s.staerke > spieler[id].staerke).length;
    return wert * (1.1 + z * .25 + (rang < 3 ? .4 : rang < 11 ? .2 : 0));
  },
  gesperrt: (st, id) => Math.max(0, (st.sperre[id] || 0) - transfer.woche(st)),
  gebote: (st, id) => MAX_GEBOTE - (st.gespraech[id] ? st.gespraech[id].n : 0),
  /** Gibt { ja } oder { ja: false, antwort, rest } zurück. Nach dem zweiten Nein ist erst einmal Schluss. */
  biete(st, id, betrag) {
    const g = st.gespraech[id] ||= { min: transfer.mindestens(st, id), n: 0 };
    if (betrag >= g.min) { transfer.hole(st, id, betrag); return { ja: true }; }
    const nah = betrag / g.min, rest = MAX_GEBOTE - ++g.n;
    if (!rest) { delete st.gespraech[id]; st.sperre[id] = transfer.woche(st) + SPERRE_TAGE; }
    return { ja: false, rest, antwort: nah > .93 ? 'Da fehlt nur noch wenig.' : nah > .8 ? 'Das ist uns zu wenig.' : 'Das ist uns viel zu wenig.' };
  },
  hole(st, id, betrag) {
    const von = transfer.vereinVon(st, id);
    st.geld -= betrag + transfer.handgeld(st, id);
    transfer.melde(st, id, von, st.verein, betrag);
    st.kader.push(id); st.laune[id] = 75; delete st.wechsel[id]; delete st.gespraech[id];
    st.markt = st.markt.filter(i => i !== id);
  },
  /** Gibt einen von uns ab. */
  gib(st, id, an, betrag) {
    st.geld += betrag;
    st.kader = st.kader.filter(i => i !== id);
    if (spieler[id]) { transfer.melde(st, id, st.verein, an, betrag); transfer.setze(st, id, an); } else delete st.stat[id];
    for (const k of ['plus', 'talente', 'laune', 'verletzt', 'fit', 'serie']) delete st[k][id];
    if (st.angebot && st.angebot.id === id) st.angebot = null;
    if (st.elf.includes(id)) mgr.beste(st);
  },
  setze(st, id, an) { if (spieler[id].verein.id === an) delete st.wechsel[id]; else st.wechsel[id] = an; },
  melde(st, id, von, an, betrag) {
    if (!st.berichte[0] || st.berichte[0].saison !== st.saison || st.berichte[0].tag !== st.tag) st.berichte = [{ saison: st.saison, tag: st.tag, liste: [] }, ...st.berichte].slice(0, 6);
    st.berichte[0].liste.push([id, von, an, Math.round(betrag * 10) / 10]);
  },
  /** Ein Verein, zu dem ein Spieler dieser Stärke passt. */
  abnehmer(st, staerke, ausser) {
    const alle = Object.keys(st.welt).filter(l => l !== 'rl').flatMap(l => st.welt[l].ids).filter(v => v !== ausser && v !== st.verein && v !== 'eigen');
    const passend = alle.filter(v => Math.abs(ligawelt.wert(st, v) + 5 - staerke) < 4);
    return eins(passend.length ? passend : alle.sort((a, b) => Math.abs(ligawelt.wert(st, a) + 5 - staerke) - Math.abs(ligawelt.wert(st, b) + 5 - staerke)).slice(0, 5));
  },
  /** Einmal je Spieltag: Die anderen Vereine handeln miteinander, oft in unserer Liga. */
  andere(st) {
    const top = Object.keys(st.welt).filter(l => LIGEN[l].stufe === 1);
    for (let n = ganz(2, 5), versuche = 0; n && versuche < 30; versuche++) {
      const von = eins(st.welt[Math.random() < .5 ? st.liga : eins(top)].ids);
      if (von === st.verein || von === 'eigen') continue;
      const kader = transfer.kader(st, von), s = eins(kader);
      if (kader.length < 18 || (s.pos === 'T' && kader.filter(x => x.pos === 'T').length < 3) || ausbau.zuAlt(st, s.id) || st.gespraech[s.id]) continue;
      const an = transfer.abnehmer(st, s.staerke, von), schub = klemme((s.staerke - ligawelt.wert(st, an) - 2) * .08, -.3, .8);
      transfer.melde(st, s.id, von, an, transfer.preis(st, s) * (.9 + Math.random() * .5));
      transfer.setze(st, s.id, an);
      st.markt = st.markt.filter(i => i !== s.id);
      st.form[an] = klemme((st.form[an] || 0) + schub, -4, 4); st.form[von] = klemme((st.form[von] || 0) - schub, -4, 4);
      n--;
    }
  },
  /** Transferliste auffrischen: Ein Teil bleibt stehen, dazu kommen Spieler, die zu uns passen, und ein paar Stars. */
  neueListe(st) {
    const wir = mgr.teamwert(st, st.verein).reduce((a, b) => a + b) / 2, drin = new Set(st.kader);
    const frei = mische(Object.values(spieler)).slice(0, 1500).filter(s => !s.ersetzt && !drin.has(s.id) && !ausbau.zuAlt(st, s.id) && !st.sperre[s.id]);
    const gut = frei.filter(s => transfer.preis(st, s) <= st.geld).sort((a, b) => b.staerke - a.staerke).slice(0, 40), passt = frei.filter(s => Math.abs(s.staerke - wir) < 6), stars = frei.filter(s => s.staerke > wir + 6);
    const bleibt = st.markt.filter(id => spieler[id] && !drin.has(id) && !ausbau.zuAlt(st, id) && Math.random() < .6).slice(0, 7);
    st.markt = [...new Set([...bleibt, ...[...mische(gut).slice(0, 4), ...mische(passt).slice(0, 6), ...mische(stars).slice(0, 3)].map(s => s.id)])].slice(0, 14);
  },
  /** Manchmal will ein anderer Verein einen von uns, am liebsten einen Unzufriedenen. */
  neuesAngebot(st) {
    st.angebot = null;
    if (Math.random() > .3) return;
    const wir = mgr.teamwert(st, st.verein).reduce((a, b) => a + b) / 2, topf = st.kader.filter(id => !eigene[id] && mgr.staerke(st, id) > wir - 5);
    const id = eins(topf.flatMap(i => mgr.laune(st, i) < 30 ? [i, i, i, i] : [i]));
    if (id) st.angebot = { id, verein: transfer.abnehmer(st, mgr.staerke(st, id) + 2, st.verein), geld: Math.round(mgr.wert(st, id) * (1.05 + Math.random() * .4) * 10) / 10 };
  },
  /** Mehr verlangen: geht einmal. Entweder legen sie etwas drauf, oder sie sind weg. */
  mehrVerlangen(st) {
    const a = st.angebot;
    if (!a || a.mehr) return false;
    if (Math.random() < .55) { a.geld = Math.round(a.geld * 11.5) / 10; a.mehr = true; return true; }
    st.angebot = null;
    return false;
  },
  /** Sucht Spieler. filter: { text, pos, liga, liste } */
  suche(st, { text = '', pos = '', liga = '', liste = false }, n = 30) {
    const kurz = t => alsDatei(t), worte = kurz(text.trim()), ids = liga && new Set(st.welt[liga].ids);
    return Object.values(spieler).filter(s => (!pos || mgr.heimat(s) === pos) && (!worte || kurz(s.name).includes(worte) || kurz(mgr.verein(st, transfer.vereinVon(st, s.id)).name).includes(worte)))
      .filter(s => !s.ersetzt && !st.kader.includes(s.id) && !ausbau.zuAlt(st, s.id) && (!liste || st.markt.includes(s.id)) && (!ids || ids.has(transfer.vereinVon(st, s.id)))).sort((a, b) => b.staerke - a.staerke).slice(0, n);
  },
};
