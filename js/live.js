'use strict';
// Liga live: Tabelle, Ergebnisse und Tore von OpenLigaDB (kostenlos, ohne Anmeldung)

const alleVereine = () => ligen[0].vereine;
const GEGNER = alleVereine().filter(v => v.id !== 'vfb').map(v => ({ verein: v, name: v.name, trikot: v.farben[0], hose: v.farben[1], haut: eins(['#f0c39a', '#c98f62', '#8a5a3a']) }));

const API = 'https://api.openligadb.de/', VFB_ID = 16;
const saison = () => { const d = new Date(); return d.getFullYear() - (d.getMonth() < 6 ? 1 : 0); };
const hole = async pfad => { const a = await fetch(API + pfad); if (!a.ok) throw new Error(a.status); return a.json(); };

let tabelle = speicher.lies('tabelle', {
  stand: '23.12.2026',
  zeilen: alleVereine().map(v => ({ tid: v.tid, name: v.name, sp: 14, pkt: v.tab[0], tore: v.tab[1], gegen: v.tab[2] }))
    .sort((a, b) => b.pkt - a.pkt || (b.tore - b.gegen) - (a.tore - a.gegen) || b.tore - a.tore),
});
async function tabelleLaden() {
  try {
    const daten = await hole(`getbltable/bl1/${saison()}`);
    if (!Array.isArray(daten) || daten.length < 18) return;
    tabelle = {
      stand: new Date().toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
      zeilen: daten.map(t => ({ tid: t.teamInfoId, name: t.shortName || t.teamName, sp: t.matches, tore: t.goals, gegen: t.opponentGoals, pkt: t.points })),
    };
    speicher.schreib('tabelle', tabelle);
    if (!$('home').hidden) zeichneStart();
  } catch { /* offline: gespeicherter Stand bleibt */ }
}

const tabellenHtml = (zeilen, voll) => `<table class="liga"><tr><th></th><th>Verein</th>${voll ? '<th>Spiele</th><th>Tore</th><th>Diff.</th>' : ''}<th>Pkt.</th></tr>` +
  zeilen.map(z => `<tr class="${z.wir || z.tid === VFB_ID ? 'wir' : ''}"><td>${z.platz}</td><td>${sicher(z.name)}</td>${voll ? `<td>${z.sp}</td><td>${z.tore}:${z.gegen}</td><td>${z.tore - z.gegen}</td>` : ''}<td>${z.pkt}</td></tr>`).join('') + '</table>';
const mitPlatz = zeilen => zeilen.map((z, i) => ({ ...z, platz: i + 1 }));

function miniTabelle() {
  const alle = mitPlatz(tabelle.zeilen), ab = klemme(alle.findIndex(z => z.tid === VFB_ID) - 3, 0, alle.length - 6);
  return tabellenHtml(alle.slice(ab, ab + 6));
}

// Für Europa pflegen Freiwillige mehrere Fassungen; die App nimmt die mit den meisten Ergebnissen.
const WETTBEWERBE = {
  bl1: { name: 'Bundesliga', quellen: ['bl1'] },
  ucl: { name: 'Champions League', quellen: ['ucl', 'ucl2026'] },
  uel: { name: 'Europa League', quellen: ['uel2026', 'uel'] },
  uecl: { name: 'Conference League', quellen: ['uecl2026', 'uecl'] },
  dfb: { name: 'DFB-Pokal', quellen: ['dfb'] },
};

function kuerze(m) {
  const end = (m.matchResults || []).find(r => r.resultTypeID === 2) || (m.matchResults || []).slice(-1)[0];
  const tore = (m.goals || []).map(g => ({ a: g.scoreTeam1, b: g.scoreTeam2, min: g.matchMinute, wer: g.goalGetterName || '', art: g.isOwnGoal ? 'Eigentor' : g.isPenalty ? 'Elfmeter' : '' }));
  const letztes = tore[tore.length - 1], zeit = Date.parse(m.matchDateTimeUTC || m.matchDateTime);
  const laeuft = !m.matchIsFinished && Date.now() > zeit && Date.now() - zeit < 3 * 3600e3;
  const stand = m.matchIsFinished && end ? [end.pointsTeam1, end.pointsTeam2] : laeuft ? (letztes ? [letztes.a, letztes.b] : [0, 0]) : null;
  const team = t => ({ tid: t.teamId, name: t.shortName || t.teamName });
  return { gruppe: m.group.groupOrderID, gruppenName: m.group.groupName, zeit, laeuft, fertig: m.matchIsFinished, stand, tore, heim: team(m.team1), gast: team(m.team2) };
}

// Offizieller Player des VfB-Radios, derselbe wie auf https://www.vfb.de/de/1893/aktuell/vfb-radio/
const FANRADIO = 'https://mycrocast-webplayer.s3.eu-central-1.amazonaws.com/player-demo.html?player=LITE_PLAYER&token=1709727814147_e986778a-109f-4fff-9b73-7290f089e0d0';

spiele.live = {
  titel: 'Liga live',
  start(buehne) {
    let wahl = 'bl1', spieleListe = [], gruppe = 0, quelle = '', auf = null, meldung = '', lebt = true;
    buehne.innerHTML = `<div class="mg"><div class="reiter"></div><div class="mgin"></div>
      <div class="radio"><p><b>VfB-Fanradio</b><small>Live ab 15 Minuten vor dem Anpfiff</small></p>${navigator.onLine ? `<iframe src="${FANRADIO}" title="VfB-Fanradio" allow="autoplay" sandbox="allow-scripts allow-same-origin"></iframe>` : '<p>Dafür braucht das iPad Internet.</p>'}</div></div>`;
    const reiter = buehne.querySelector('.reiter'), inhalt = buehne.querySelector('.mgin');

    async function lade() {
      const w = wahl;
      const cache = speicher.lies('live.' + w, null);
      spieleListe = cache ? cache.liste : []; quelle = cache ? cache.quelle : ''; meldung = 'Lade Ergebnisse …';
      springe(); male();
      let beste = null, erreicht = false;
      for (const q of WETTBEWERBE[w].quellen) {
        try {
          const l = (await hole(`getmatchdata/${q}/${saison()}`)).map(kuerze), fertig = l.filter(s => s.fertig).length;
          erreicht = true;
          if (l.length && (!beste || fertig > beste.fertig)) beste = { liste: l, quelle: q, fertig };
        } catch { /* nächste Quelle versuchen */ }
      }
      if (!lebt || w !== wahl) return;
      if (beste) {
        const erst = !spieleListe.length;
        spieleListe = beste.liste; quelle = beste.quelle; meldung = '';
        speicher.schreib('live.' + w, { liste: beste.liste, quelle: beste.quelle });
        if (erst || !gruppe) springe();
      } else meldung = erreicht ? 'Für diesen Wettbewerb sind noch keine Spiele eingetragen.' : spieleListe.length ? 'Keine Verbindung. Du siehst den letzten gespeicherten Stand.' : 'Hier kommen Ergebnisse, sobald das iPad Internet hat.';
      male();
    }
    /** Laufende Runde auffrischen, damit nicht jedes Mal die ganze Saison geladen wird. */
    async function auffrischen() {
      if (!spieleListe.some(s => s.gruppe === gruppe && !s.fertig && Date.now() > s.zeit - 6e5 && Date.now() - s.zeit < 4 * 3600e3)) return;
      const w = wahl, g = gruppe;
      try {
        const neu = (await hole(`getmatchdata/${quelle}/${saison()}/${g}`)).map(kuerze);
        if (!lebt || w !== wahl || !neu.length) return;
        spieleListe = [...spieleListe.filter(s => s.gruppe !== g), ...neu];
        if (g === gruppe) male();
        if (w === 'bl1') tabelleLaden();
      } catch { /* beim nächsten Mal wieder */ }
    }
    const gruppen = () => [...new Map(spieleListe.map(s => [s.gruppe, s.gruppenName])).entries()].sort((a, b) => a[0] - b[0]);
    /** Zur Runde springen, deren Spiele zeitlich am nächsten liegen. */
    function springe() {
      const naechstes = spieleListe.reduce((b, s) => !b || Math.abs(s.zeit - Date.now()) < Math.abs(b.zeit - Date.now()) ? s : b, null);
      gruppe = naechstes ? naechstes.gruppe : 0;
    }
    const zeile = (s, i) => {
      const wir = s.heim.tid === VFB_ID || s.gast.tid === VFB_ID;
      const mitte = s.stand ? s.stand.join(':') : new Date(s.zeit).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
      const tore = auf === i ? `<div class="tore">${s.tore.length ? s.tore.map(t => `<p>${t.min ? t.min + '. Minute' : 'Tor'} <b>${t.a}:${t.b}</b> ${sicher(t.wer)}${t.art ? ` (${t.art})` : ''}</p>`).join('') : `<p>${s.stand ? 'Keine Tore eingetragen.' : 'Noch nicht gespielt.'}</p>`}</div>` : '';
      return `<button class="partie${wir ? ' wir' : ''}" data-i="${i}"><span>${sicher(s.heim.name)}</span><b class="${s.stand ? '' : 'zeit'}">${mitte}</b><span>${sicher(s.gast.name)}</span>${s.laeuft ? '<em>läuft</em>' : ''}</button>${tore}`;
    };
    function male() {
      reiter.innerHTML = Object.entries(WETTBEWERBE).map(([k, w]) => `<button data-w="${k}" class="${k === wahl ? 'an' : ''}">${w.name}</button>`).join('');
      const liste = spieleListe.filter(s => s.gruppe === gruppe).sort((a, b) => a.zeit - b.zeit), g = gruppen(), i = g.findIndex(x => x[0] === gruppe);
      let tag = '';
      const partien = liste.map((s, n) => {
        const d = new Date(s.zeit).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
        const kopfzeile = d === tag ? '' : `<h4>${d}</h4>`;
        tag = d;
        return kopfzeile + zeile(s, n);
      }).join('');
      const runde = `<div class="runde"><button class="k" data-g="${i - 1}" ${i > 0 ? '' : 'disabled'} aria-label="Vorherige Runde">Früher</button><h3>${sicher(i >= 0 ? g[i][1] : WETTBEWERBE[wahl].name)}</h3><button class="k" data-g="${i + 1}" ${i >= 0 && i < g.length - 1 ? '' : 'disabled'} aria-label="Nächste Runde">Später</button></div>`;
      const spieltag = `<div>${runde}${partien}<p class="leise">${meldung || (liste.length ? 'Antippen zeigt die Torschützen. Laufende Spiele werden jede Minute aufgefrischt.' : '')}</p></div>`;
      inhalt.innerHTML = wahl === 'bl1' ? `<div class="zwei live"><div><h3>Tabelle</h3>${tabellenHtml(mitPlatz(tabelle.zeilen), true)}<p class="leise">Stand ${tabelle.stand}. Daten: OpenLigaDB</p></div>${spieltag}</div>` : `<div class="schmal">${spieltag}</div>`;
    }
    buehne.firstChild.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.w) { wahl = b.dataset.w; auf = null; gruppe = 0; lade(); }
      else if (b.dataset.g) { gruppe = gruppen()[+b.dataset.g][0]; auf = null; male(); auffrischen(); }
      else if (b.dataset.i) { auf = auf === +b.dataset.i ? null : +b.dataset.i; male(); }
    };
    lade();
    tabelleLaden().then(() => lebt && male());
    const uhr = setInterval(auffrischen, 60000);
    return () => { lebt = false; clearInterval(uhr); };
  },
};
