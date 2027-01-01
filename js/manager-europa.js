'use strict';
// Liga-Manager, Teil 2: Champions League und Europa League. Vereinfacht: 16 Teams, vier Gruppen, dann Viertelfinale, Halbfinale, Finale.

const EUROPA_TEAMS = {};   // id -> { name, wert }; Stärken sind ausgedacht
const EUROPA_LISTEN = {
  CL: 'Paris 79|Real Madrid 79|Barcelona 78|Arsenal 78|Liverpool 77|Manchester City 77|Inter Mailand 76|Atlético Madrid 75|Neapel 74|Benfica 72|Sporting 72|PSV 71|Galatasaray 71|Marseille 72|Brügge 69|Ajax 69|Olympiakos 68|Kopenhagen 66',
  EL: 'AS Rom 74|Aston Villa 75|Lyon 72|Betis 72|Lille 72|Porto 72|Feyenoord 70|Fenerbahçe 70|Braga 69|Celtic 68|Rangers 67|Salzburg 67|Slavia Prag 67|Midtjylland 66|Basel 65|Young Boys 64|Ferencváros 64|Maccabi Tel Aviv 63',
};
for (const art in EUROPA_LISTEN) EUROPA_LISTEN[art] = EUROPA_LISTEN[art].split('|').map((t, i) => { const [, name, wert] = t.match(/^(.+) (\d+)$/); EUROPA_TEAMS[art + i] = { id: art + i, name, wert: wert - 2 }; return art + i; });

/** Liest einen Kader nur für den Liga-Manager (Format siehe daten/ausland.js). Diese Spieler fehlen im Album und im Quartett. */
const kaderLesen = (team, v) => ['T', 'A', 'M', 'S'].flatMap(pos => v[pos].split('|').map(zeile => {
  const [, nr, name, datum, staerke] = zeile.match(/^(\d+) (.+) (\d{6}) (\d+)$/), jahr = +datum.slice(4);
  const s = { id: `${team.id}-${alsDatei(name)}`, nr: +nr, name, pos, geb: new Date((jahr > 26 ? 1900 : 2000) + jahr, datum.slice(2, 4) - 1, +datum.slice(0, 2)), verein: team, staerke: +staerke, ausland: true };
  if (spieler[s.id]) s.id += '-' + datum;                           // zwei mit gleichem Namen in einem Verein
  return spieler[s.id] = s;
}));
/** Kader ausländischer Vereine, siehe daten/ausland.js */
function ausland(proVerein) {
  for (const [name, v] of Object.entries(proVerein)) {
    const team = Object.values(EUROPA_TEAMS).find(t => t.name === name);
    team.farben = v.farben;
    team.spieler = kaderLesen(team, v);
  }
}

const EUROPA_NAME = { CL: 'Champions League', EL: 'Europa League' };
const EUROPA_TAGE = [2, 4, 6, 9, 11, 13, 21, 23, 26, 28, 33];   // so viele Ligaspiele müssen vor der Runde gespielt sein
const EUROPA_RUNDEN = ['1. Gruppenspiel', '2. Gruppenspiel', '3. Gruppenspiel', '4. Gruppenspiel', '5. Gruppenspiel', '6. Gruppenspiel', 'Viertelfinale, Hinspiel', 'Viertelfinale, Rückspiel', 'Halbfinale, Hinspiel', 'Halbfinale, Rückspiel', 'Finale'];
/** Prämien in Mio.: fürs Dabeisein, je Sieg und Unentschieden in der Gruppe, fürs Erreichen der Runden und für den Titel. */
const EUROPA_PRAEMIEN = {
  CL: { start: 10, sieg: 1, remis: .4, viertel: 5, halb: 6, finale: 8, titel: 15 },
  EL: { start: 5, sieg: .5, remis: .2, viertel: 2.5, halb: 3, finale: 4, titel: 8 },
};

const europa = {
  /** Wettbewerb, für den ein Platz in der Liga reicht. */
  artFuer: platz => platz <= 4 ? 'CL' : platz <= 6 ? 'EL' : null,
  /** Prämie für unser Spiel in Runde r. */
  bonus(e, r, { wir, die, weiter }) {
    const p = EUROPA_PRAEMIEN[e.art];
    if (r < 6) return (wir > die ? p.sieg : wir === die ? p.remis : 0) + (r === 5 && !e.raus ? p.viertel : 0);
    return weiter ? { 7: p.halb, 9: p.finale, 10: p.titel }[r] : 0;
  },
  neu(st, art) {
    const teams = mische(EUROPA_LISTEN[art].filter(v => v !== st.verein)).slice(0, 15).sort((a, b) => EUROPA_TEAMS[b].wert - EUROPA_TEAMS[a].wert);
    teams.splice(8, 0, st.verein);                                   // wir kommen aus dem dritten Lostopf
    const toepfe = [0, 4, 8, 12].map(i => mische(teams.slice(i, i + 4)));
    const gruppen = [0, 1, 2, 3].map(g => toepfe.map(t => t[g]));
    return {
      art, runde: 0, raus: '', sieger: null, paare: [], ergebnisse: [],
      gruppen: gruppen.map(g => ({ plan: mgr.spielplan(g), tabelle: Object.fromEntries(g.map(v => [v, { sp: 0, pkt: 0, tore: 0, gegen: 0 }])) })),
    };
  },
  /** Ist jetzt ein Europapokalspiel dran? */
  dran: st => !!st.europa && !st.europa.raus && !st.europa.sieger && st.tag >= EUROPA_TAGE[st.europa.runde],
  /** Unser nächstes Spiel [heim, gast]. */
  naechstes(st) {
    const e = st.europa, alle = e.runde < 6 ? e.gruppen.flatMap(g => g.plan[e.runde]) : e.paare.map(p => e.runde % 2 ? [p.b, p.a] : [p.a, p.b]);
    return alle.find(p => p.includes(st.verein));
  },
  /** Spielt eine Runde für alle und gibt unser Spiel zurück (oder nichts, wenn wir nicht mehr dabei sind). */
  runde(st) {
    const e = st.europa, r = e.runde;
    let unser = null;
    const spiel = (h, g, neutral) => { const [a, b] = mgr.spiele(st, h, g, neutral); if (h === st.verein || g === st.verein) unser = { h, g, a, b }; return [h, g, a, b]; };
    if (r < 6) {
      e.ergebnisse = e.gruppen.flatMap(gr => gr.plan[r].map(([h, g]) => { const x = spiel(h, g); mgr.bucheTabelle(gr.tabelle, ...x); return x; }));
      if (r === 5) {
        const [A, B, C, D] = e.gruppen.map(gr => mgr.sortiere(st, gr.tabelle).map(z => z.id));
        europa.paaren(e, [A[0], B[1], B[0], A[1], C[0], D[1], D[0], C[1]]);
        if (![A, B, C, D].some(g => g.slice(0, 2).includes(st.verein))) e.raus = 'in der Gruppe';
      }
    } else {
      const rueck = r === 7 || r === 9, finale = r === 10;
      e.ergebnisse = e.paare.map(p => {
        const x = rueck ? spiel(p.b, p.a) : spiel(p.a, p.b, finale), [ta, tb] = rueck ? [x[3], x[2]] : [x[2], x[3]];
        p.ta += ta; p.tb += tb;
        if (rueck || finale) {
          p.elfer = p.ta === p.tb;
          p.weiter = p.ta > p.tb || (p.elfer && Math.random() < .5) ? p.a : p.b;
        }
        return x;
      });
      if (rueck || finale) {
        const unseres = e.paare.find(p => p.a === st.verein || p.b === st.verein);
        if (unser && unseres) { unser.weiter = unseres.weiter === st.verein; unser.elfer = unseres.elfer; unser.gesamt = unseres.a === st.verein ? [unseres.ta, unseres.tb] : [unseres.tb, unseres.ta]; }
        if (unser && !unser.weiter) e.raus = finale ? 'im Finale' : r === 7 ? 'im Viertelfinale' : 'im Halbfinale';
        if (finale) e.sieger = e.paare[0].weiter; else europa.paaren(e, e.paare.map(p => p.weiter));
      }
    }
    e.runde++;
    if (!unser) return null;
    const elf = [...st.elf], sp = { ...mgr.abrechnen(st, unser, 1.5), elf }, bonus = europa.bonus(e, r, { ...sp, weiter: unser.weiter });
    st.geld += bonus;
    if (r === 10 && unser.weiter) st.euroTitel++;
    return { ...sp, europa: EUROPA_NAME[e.art], runde: EUROPA_RUNDEN[r], ...unser, bonus, titel: r === 10 && unser.weiter, raus: e.raus, gruppeGeschafft: r === 5 && !e.raus };
  },
  paaren(e, ids) { e.paare = []; for (let i = 0; i < ids.length; i += 2) e.paare.push({ a: ids[i], b: ids[i + 1], ta: 0, tb: 0, weiter: null }); },
  /** Sind wir raus, läuft der Wettbewerb ohne uns zu Ende, damit am Schluss ein Sieger feststeht. */
  zuEnde(st) { while (st.europa && !st.europa.sieger) europa.runde(st); },
};
