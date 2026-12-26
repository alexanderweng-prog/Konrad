'use strict';
// Liga-Manager: Wer trifft, wer legt auf, wer sieht Karten? Gilt für alle 18 Vereine, damit es eine echte Torschützenliste gibt.
// st.stat (Liga, alle Vereine) und st.statEuro (Europapokal, nur unser Team): Spieler -> [Spiele, Tore, Vorlagen, Gelb, Rot, zu null]

const STAT = { tore: 1, vorlagen: 2, gelb: 3, rot: 4, null: 5 };
const statistik = {
  /** Die üblichen Verdächtigen eines Computer-Vereins: [Kürzel, Platz], ohne Spieler, die bei uns sind. */
  stamm(st, verein) {
    const frei = (vereine[verein] || EUROPA_TEAMS[verein]).spieler.filter(s => !st.kader.includes(s.id)).sort((a, b) => b.staerke - a.staerke);
    return [['T', 1], ['A', 5], ['M', 5], ['S', 3]].flatMap(([p, n]) => frei.filter(s => mgr.heimat(s) === p).slice(0, n).map(s => [s.id, p]));
  },
  team(st, verein) {
    if (verein === st.verein) { const pl = FORMATIONEN[st.formation].split(' '); return st.elf.map((id, i) => [id, pl[i]]); }
    return (vereine[verein] || EUROPA_TEAMS[verein]).spieler ? statistik.stamm(st, verein) : [];     // nicht jeder Verein aus dem Ausland hat einen Kader
  },
  /** Zieht einen Spieler nach Platz und Können; ohne = dieser nicht. */
  zieh(st, team, gewicht, wert, ohne) {
    const lose = team.filter(([id]) => id !== ohne).map(([id, p]) => [id, gewicht[p] * Math.exp((mgr.werte(st, id)[wert] - 70) / 17)]);
    let r = Math.random() * lose.reduce((n, l) => n + l[1], 0);
    return (lose.find(l => (r -= l[1]) <= 0) || lose[0] || [null])[0];
  },
  /** Was im Spiel h gegen g (Ergebnis a:b) passiert: [{ min, seite, art: 'tor'|'gelb'|'rot', wer, vorlage }] */
  ereignisse(st, h, g, a, b) {
    const liste = [];
    for (const [seite, verein, tore] of [['h', h, a], ['g', g, b]]) {
      const team = statistik.team(st, verein);
      for (let i = 0; i < tore; i++) {
        const wer = statistik.zieh(st, team, { T: 0, A: .7, M: 2, S: 5 }, 'schuss');
        liste.push({ min: ganz(2, 90), seite, art: 'tor', wer, vorlage: Math.random() < .78 ? statistik.zieh(st, team, { T: .1, A: 1.5, M: 4, S: 2.5 }, 'pass', wer) : null });
      }
      if (!team.length) continue;
      const verwarnt = new Set();
      for (let i = mgr.poisson(1.8); i > 0; i--) verwarnt.add(statistik.zieh(st, team, { T: .3, A: 3, M: 3, S: 1.2 }, 'abwehr'));
      verwarnt.forEach(wer => liste.push({ min: ganz(8, 90), seite, art: 'gelb', wer }));
      const rot = Math.random() < .05 && eins(team.slice(1))[0];
      if (rot && !verwarnt.has(rot)) liste.push({ min: ganz(30, 90), seite, art: 'rot', wer: rot });
    }
    return liste;
  },
  /** Trägt ein Spiel ein und gibt seine Ereignisse zurück. */
  buche(st, h, g, a, b) {
    const euro = !!(EUROPA_TEAMS[h] || EUROPA_TEAMS[g]), ziel = euro ? st.statEuro : st.stat, liste = statistik.ereignisse(st, h, g, a, b);
    const plus = (id, i) => { if (id && (!euro || st.kader.includes(id))) (ziel[id] ||= [0, 0, 0, 0, 0, 0])[i]++; };
    for (const [verein, gegentore] of [[h, b], [g, a]]) {
      const team = statistik.team(st, verein);
      if (verein === st.verein) team.forEach(([id]) => plus(id, 0));
      if (!gegentore && team.length) plus(team[0][0], STAT.null);
    }
    liste.forEach(e => { plus(e.wer, STAT[e.art === 'tor' ? 'tore' : e.art]); plus(e.vorlage, STAT.vorlagen); });
    return liste;
  },
  /** Zusammen aus Liga und Europapokal. */
  gesamt: (st, id) => [0, 1, 2, 3, 4, 5].map(i => (st.stat[id] || [])[i] || 0).map((n, i) => n + ((st.statEuro[id] || [])[i] || 0)),
  /** Liste der Besten in der Liga: [Kürzel, Zahl], bei Karten zählt Rot dreifach. */
  beste(st, was, n = 15) {
    const zahl = z => was === 'karten' ? z[3] + 3 * z[4] : z[STAT[was]];
    return Object.entries(st.stat).filter(([id, z]) => zahl(z) && mgr.gibtEs(st, id)).sort((a, b) => zahl(b[1]) - zahl(a[1]) || b[1][1] + b[1][2] - a[1][1] - a[1][2]).slice(0, n);
  },
  vereinVon: (st, id) => st.kader.includes(id) || !spieler[id] ? mgr.verein(st, st.verein).name : spieler[id].verein.name,
};

const STATLISTEN = { tore: 'Tore', vorlagen: 'Vorlagen', karten: 'Karten', null: 'Zu null' };
/** Seite «Spieler» im Liga-Manager. */
function statistikSeite(st, was) {
  const karten = z => `<i class="kaertchen"></i>${z[3]} <i class="kaertchen rot"></i>${z[4]}`, liste = statistik.beste(st, was);
  const reihe = ([id, z], i) => { const s = mgr.spieler(st, id); return `<div class="reihe${st.kader.includes(id) ? ' wir' : ''}"><b class="rang">${i + 1}</b><span class="minifoto">${managerBild(s)}</span><span class="n">${sicher(s.name)}<small>${sicher(statistik.vereinVon(st, id))}</small></span><span class="s">${was === 'karten' ? karten(z) : z[STAT[was]]}</span></div>`; };
  const team = st.kader.map(id => [mgr.spieler(st, id), statistik.gesamt(st, id)]).filter(([, z]) => z[0]).sort(([, a], [, b]) => b[1] - a[1] || b[2] - a[2] || b[0] - a[0]);
  const text = { tore: 'Wer trifft am häufigsten?', vorlagen: 'Wer hat den letzten Pass vor dem Tor gespielt?', karten: 'Wer hat die meisten Karten?', null: 'Welcher Torwart hat am häufigsten kein Tor kassiert?' }[was];
  return `<div class="zwei"><div><h3>Ganze Liga</h3><div class="wahl">${Object.entries(STATLISTEN).map(([k, n]) => `<button data-stat="${k}" class="${k === was ? 'an' : ''}">${n}</button>`).join('')}</div><p class="leise">${text}</p>${liste.map(reihe).join('') || '<p>Noch nichts passiert. Spiel zuerst einen Spieltag.</p>'}</div>
    <div><h3>Dein Team</h3><p class="leise">Liga und Europapokal zusammen</p>${team.length ? `<table class="statistik"><tr><th>Spieler</th><th>Spiele</th><th>Tore</th><th>Vorl.</th><th><i class="kaertchen"></i></th><th><i class="kaertchen rot"></i></th></tr>${team.map(([s, z]) => `<tr><td>${sicher(s.name)}</td>${z.slice(0, 5).map(n => `<td>${n || '–'}</td>`).join('')}</tr>`).join('')}</table>` : '<p>Hier stehen deine Spieler nach dem ersten Spiel.</p>'}
      ${st.koenige.length ? `<h3>Torschützenkönige</h3>${st.koenige.map(k => `<p>Saison ${k.saison}: <b>${sicher(k.name)}</b> (${sicher(k.verein)}), ${k.tore} Tore</p>`).join('')}` : ''}</div></div>`;
}
