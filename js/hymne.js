'use strict';
// Beim nächsten Öffnen nach einem VfB-Spiel: Sieg → Hymne (ton/hymne), Niederlage → Trostlied (ton/trost), je als .m4a oder .mp3.

const hymne = {
  spieler: null,
  async start(lied, zuEnde) {
    const a = hymne.spieler = hymne.spieler || new Audio();
    a.onended = zuEnde;
    for (const datei of [`ton/${lied}.m4a`, `ton/${lied}.mp3`]) {
      a.src = datei;
      try { return await a.play(); } catch (fehler) {
        if (fehler.name === 'NotAllowedError') throw fehler;
        if (fehler.name === 'AbortError') return; // während des Ladens gestoppt
      }
    }
    hymne.ersatz(lied);
  },
  stopp() { if (hymne.spieler) hymne.spieler.pause(); },
  /** Eigene kurze Melodie als Ersatz, solange keine Datei da ist: [Tonhöhe, Beginn, Dauer]. */
  ersatz(lied) {
    const vorher = profil.ton, sieg = lied === 'hymne';
    profil.ton = true;
    (sieg ? [[392, 0, .18], [392, .2, .18], [523, .4, .38], [659, .8, .18], [587, 1, .18], [659, 1.2, .38], [784, 1.6, .9]]
      : [[330, 0, .45], [294, .5, .45], [262, 1, .45], [294, 1.5, .45], [330, 2, .45], [392, 2.5, 1]]).forEach(([f, start, dauer]) => {
      piep(f, dauer, sieg ? 'square' : 'sine', sieg ? .06 : .12, f, start);
      piep(f / 2, dauer, 'triangle', .12, f / 2, start);
    });
    profil.ton = vorher;
  },
};

/** Sucht das letzte VfB-Spiel aller Wettbewerbe und feiert oder tröstet einmal pro Spiel. Bei Unentschieden passiert nichts. */
async function spielMelden() {
  let letztes;
  try {
    const spieleListe = await hole(`getmatchesbyteamid/${VFB_ID}/2/6`);
    spieleMerken(spieleListe);
    if (!$('home').hidden) zeichneStart();
    letztes = spieleListe.filter(m => m.matchIsFinished && (m.matchResults || []).length).sort((a, b) => Date.parse(b.matchDateTimeUTC) - Date.parse(a.matchDateTimeUTC))[0];
  } catch { return; /* offline: beim nächsten Öffnen wieder */ }
  if (!letztes || letztes.matchID === profil.gefeiert) return;
  const end = [...letztes.matchResults].sort((a, b) => b.resultOrderID - a.resultOrderID)[0], heim = letztes.team1.teamId === VFB_ID;
  const wir = heim ? end.pointsTeam1 : end.pointsTeam2, die = heim ? end.pointsTeam2 : end.pointsTeam1, gegner = heim ? letztes.team2 : letztes.team1;
  if (wir === die || $('home').hidden || !$('dialog').hidden) return;

  profil.gefeiert = letztes.matchID;
  profilSichern();
  const sieg = wir > die, lied = sieg ? 'hymne' : 'trost';
  const text = `<div class="sieg"><div>${$('maskottchen').innerHTML}</div><div><h2>${sieg ? 'Der VfB hat gewonnen!' : 'Kopf hoch! Diesmal hat es nicht gereicht.'}</h2><p class="ergebnis">${wir}:${die}</p><p>gegen ${sicher(gegner.shortName || gegner.teamName)}, ${sicher(letztes.leagueName.replace(/ \d{4}\/\d{4}$/, '').replace(/^1\. Fu(ß|ss)ball-/, ''))}</p></div></div>`;
  dialog(text, [['Schließen', hymne.stopp, true]]);
  if (!profil.ton) return;
  const zu = () => { $('dialog').hidden = true; };
  hymne.start(lied, zu).catch(() => beimErstenTipp(() => hymne.start(lied, zu).catch(() => { })));
}

/** iPads erlauben Musik erst nach einem Fingertipp: Der erste Tipp irgendwo startet das Lied und löst sonst nichts aus. */
function beimErstenTipp(tun) {
  const arten = ['touchend', 'click'];
  const tipp = e => {
    e.preventDefault();
    e.stopPropagation();
    arten.forEach(art => document.removeEventListener(art, tipp, true));
    tun();
  };
  arten.forEach(art => document.addEventListener(art, tipp, { capture: true, passive: false }));
}
