'use strict';
// Nach einem VfB-Sieg feiert die App beim nächsten Öffnen einmal mit der Hymne (ton/hymne.mp3).

const hymne = {
  spieler: null,
  /** iPads erlauben Musik erst nach einem Fingertipp, darum gibt es den Knopf im Dialog. */
  start(zuEnde) {
    const a = hymne.spieler = hymne.spieler || new Audio('ton/hymne.mp3');
    a.currentTime = 0;
    a.onended = zuEnde;
    return a.play().catch(fehler => { if (fehler.name === 'NotAllowedError') throw fehler; hymne.fanfare(); });
  },
  stopp() { if (hymne.spieler) hymne.spieler.pause(); },
  /** Eigene Fanfare als Ersatz, solange keine Datei da ist. */
  fanfare() {
    const vorher = profil.ton;
    profil.ton = true;
    [[392, 0, .18], [392, .2, .18], [523, .4, .38], [659, .8, .18], [587, 1, .18], [659, 1.2, .38], [784, 1.6, .9]].forEach(([f, start, dauer]) => { piep(f, dauer, 'square', .06, f, start); piep(f / 2, dauer, 'triangle', .12, f / 2, start); });
    profil.ton = vorher;
  },
};

/** Sucht das letzte VfB-Spiel aller Wettbewerbe und feiert, wenn es ein noch nicht gefeierter Sieg war. */
async function siegFeiern() {
  let letztes;
  try {
    const spieleListe = await hole(`getmatchesbyteamid/${VFB_ID}/2/0`);
    letztes = spieleListe.filter(m => m.matchIsFinished && (m.matchResults || []).length).sort((a, b) => Date.parse(b.matchDateTimeUTC) - Date.parse(a.matchDateTimeUTC))[0];
  } catch { return; /* offline: beim nächsten Öffnen wieder */ }
  if (!letztes || letztes.matchID === profil.gefeiert) return;
  const end = [...letztes.matchResults].sort((a, b) => b.resultOrderID - a.resultOrderID)[0], heim = letztes.team1.teamId === VFB_ID;
  const wir = heim ? end.pointsTeam1 : end.pointsTeam2, die = heim ? end.pointsTeam2 : end.pointsTeam1, gegner = heim ? letztes.team2 : letztes.team1;
  if (wir <= die || $('home').hidden || !$('dialog').hidden) return;

  profil.gefeiert = letztes.matchID;
  profilSichern();
  const text = `<div class="sieg"><div>${$('maskottchen').innerHTML}</div><div><h2>Der VfB hat gewonnen!</h2><p class="ergebnis">${wir}:${die}</p><p>gegen ${sicher(gegner.shortName || gegner.teamName)}, ${sicher(letztes.leagueName.replace(/ \d{4}\/\d{4}$/, '').replace(/^1\. Fu(ß|ss)ball-/, ''))}</p></div></div>`;
  const laeuft = () => dialog(text, [['Hymne stoppen', hymne.stopp, true]]);
  const zu = () => { $('dialog').hidden = true; };
  dialog(text, [['Hymne abspielen', () => { laeuft(); hymne.start(zu); }, true], ['Schließen']]);
  // Bei eingeschaltetem Ton direkt losspielen, wo der Browser es erlaubt
  if (profil.ton) hymne.start(zu).then(laeuft).catch(() => { });
}
