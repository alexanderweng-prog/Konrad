'use strict';
// Hilfe für Kinder: eine Seite mit allen Themen, dazu der Knopf „Hilfe“ in jedem Spiel

/** Thema: [Titel, Worum geht es?, [Schritte], [Tipps], Gruppe]. Die Schlüssel sind dieselben wie bei den Spielen. */
const HILFE = {
  start: ['So geht die App', 'Hier dreht sich alles um den VfB. Du kannst spielen, lernen, Sticker sammeln und echte Ergebnisse anschauen.', [
    'Tipp auf der Startseite auf ein großes Bild: <b>Spielen</b>, <b>Lernen</b> oder <b>Liga live</b>.',
    'Such dir etwas aus und tipp es an.',
    'Mit <b>Zurück</b> oben links kommst du wieder raus.',
    'Weißt du in einem Spiel nicht weiter? Tipp oben rechts auf <b>Hilfe</b>. Das Spiel wartet so lange auf dich.',
  ], ['Tipp auf das rote Trikot. Dann kannst du deinen Namen und deine Rückennummer ändern.'], 'Allgemein'],
  muenzen: ['Münzen', 'Münzen sind dein Geld in der App. Es ist kein echtes Geld. Du kannst hier nichts Echtes kaufen.', [
    'Du bekommst Münzen, wenn du ein Spiel zu Ende spielst. Je besser du bist, desto mehr gibt es meistens.',
    'Beim Lernen bekommst du für jede richtige Antwort 3 Münzen.',
    'Im Stickeralbum kostet ein Päckchen 40 Münzen.',
    'Im Liga-Manager kannst du 50 Münzen in 1 Million für neue Spieler tauschen.',
  ], ['Wie viele Münzen du hast, steht auf der Startseite ganz oben links.'], 'Allgemein'],
  ton: ['Ton und Lieder', 'Am Anfang ist der Ton aus, damit es im Zimmer leise bleibt.', [
    'Tipp auf der Startseite oben auf <b>Ton ist aus</b>. Dann steht dort <b>Ton ist an</b>.',
    'Hat der VfB gespielt, zeigt dir die App beim nächsten Öffnen, ob er gewonnen oder verloren hat.',
    'Ist der Ton an, kommt dazu ein Lied. Manchmal musst du dafür einmal auf den Bildschirm tippen.',
    'Mit <b>Schließen</b> hört das Lied auf.',
  ], ['Bei einem Unentschieden kommt keine Meldung.'], 'Allgemein'],

  manager: ['Liga-Manager', 'Du bist der Chef. Du stellst die Mannschaft auf, trainierst sie und willst Meister werden.', [
    'Such dir einen Verein aus. Oben kannst du die <b>Liga</b> wechseln: Es gibt auch die 2. und 3. Liga, England, Spanien, Italien und Frankreich. Oder gründe deinen <b>eigenen Verein</b>.',
    'Die <b>Sterne</b> zeigen, wie stark ein Verein ist. Mit wenigen Sternen ist es schwerer, Meister zu werden.',
    '<b>Aufstellung:</b> Zieh einen Spieler mit dem Finger auf einen anderen Platz. Von der Bank ziehst du ihn zur Seite aufs Feld.',
    '<b>Training:</b> Tipp auf einen Spieler und dann auf das Plus, zum Beispiel bei Schuss. Dort kannst du auch eigene Spieler erfinden.',
    '<b>Transfers:</b> Auf der <b>Transferliste</b> stehen Spieler, die ihr Verein abgeben will. Mit <b>Suchen</b> findest du jeden Spieler. Steht er nicht auf der Liste, musst du ihn abwerben. Das kostet mehr.',
    '<b>Verhandeln:</b> Du hast zwei Gebote. Sagt der Verein zweimal Nein, musst du 8 Spieltage warten.',
    '<b>Transferbericht:</b> Hier siehst du jede Woche, wer zu welchem Verein gewechselt ist.',
    '<b>Angebote:</b> Manchmal will ein anderer Verein einen von deinen Spielern und zahlt extra viel. Du kannst annehmen, ablehnen oder mehr verlangen.',
    '<b>Verein:</b> Bau dein Stadion, die Trainingsplätze, den Fanshop und mehr aus. Das bringt Geld und bessere Spieler.',
    'Tipp oben rechts auf <b>Anpfiff</b>. Dann siehst du beide Mannschaften und wie stark sie sind. Tipp noch einmal auf Anpfiff, und das Spiel läuft.',
    '<b>Kalender:</b> Hier stehen dein nächster Gegner und alle Spiele.',
    '<b>Tabelle:</b> Grün heißt Aufstieg, Rot heißt Abstieg, Gelb heißt Entscheidungsspiel. Oben kannst du andere Ligen anschauen.',
    '<b>Spieler:</b> Hier siehst du, wer in der Liga die meisten Tore, Vorlagen und Karten hat.',
    '<b>Europa:</b> Zwischen den Ligaspielen kommt die Champions League. Dafür musst du in der Liga Vierter oder besser werden.',
    '<b>Prämien:</b> Am Saisonende gibt es Geld. Je besser dein Platz, desto mehr. Im Europapokal gibt es Geld fürs Mitmachen und für jede Runde, die du schaffst.',
  ], [
    'Du kannst mehrere Vereine trainieren. Jeder hat seinen eigenen Spielstand.',
    'Jeder Spieler ist nur auf seiner richtigen Position voll stark. Ein gelber Ring heißt: Er spielt woanders.',
    'Wer oft hintereinander spielt, wird immer schneller müde und schwächer. Gib ihm eine Pause!',
    'Das kleine Gesicht zeigt die Laune. Wer gut ist und nie spielt, wird unzufrieden, spielt schlechter und will weg. Lass ihn spielen oder rede beim Training mit ihm.',
    'Sehr müde Spieler verletzen sich leichter und fehlen dann ein paar Spiele.',
    'Ein guter Spieler kommt nur, wenn dein Verein stark genug für ihn ist. Je stärker du wirst, desto mehr wollen zu dir.',
    'Spieler bis 21 Jahre lernen doppelt so schnell. Ab 31 werden sie jede Saison etwas schwächer.',
    'Fanshop und Stadion bringen nach jedem Spiel mehr Geld. Damit lohnt es sich anzufangen.',
    'Keine Lust auf Tüfteln? Tipp auf <b>Beste Elf</b> und beim Training auf <b>Trainer entscheiden lassen</b>.',
  ], 'Spielen'],
  duell: ['Duell', 'Dein Team spielt gegen das Team von einem Freund oder von jemandem aus deiner Familie.', [
    'Du findest das Duell im <b>Liga-Manager</b>, ganz unten bei den Vereinen.',
    '<b>Zu zweit:</b> Ihr sitzt am selben iPad. Jeder wählt ein Team, eine Aufstellung und eine Taktik. In der Halbzeit dürft ihr umstellen.',
    '<b>Mit Code:</b> Dein Gegner ist woanders? Tipp auf <b>Code machen</b> und schick ihm den Code.',
    'Dein Gegner schickt dir auch seinen Code. Füg ihn unten ein und tipp auf <b>Anpfiff</b>.',
    'Ihr seht beide genau dasselbe Spiel, auch wenn ihr es zu verschiedenen Zeiten anschaut.',
  ], [
    'Trainiere dein Team zuerst im Liga-Manager. Dann mach einen neuen Code, damit es im Duell stärker ist.',
    'Für noch ein Spiel braucht einer von euch einen neuen Code.',
  ], 'Spielen'],
  fuenf: ['Fünf gegen Fünf', 'Du steuerst dein Team selbst. Es gibt kein Aus und kein Abseits, der Ball prallt von der Bande ab.', [
    'Such dein Team und den Gegner aus. Fang am besten mit <b>Leicht</b> an.',
    '<b>Laufen:</b> Leg den linken Daumen links aufs Feld und schieb ihn in eine Richtung.',
    'Du steuerst immer den Spieler mit dem <b>gelben Ring</b>. Du spielst nach rechts.',
    '<b>Pass:</b> Schieb den Daumen dorthin, wo dein Mitspieler steht, und tipp auf den blauen Knopf.',
    '<b>Schuss:</b> Halt den roten Knopf gedrückt und lass ihn los. Je länger, desto fester. Schieb dabei nach oben oder unten, um in die Ecke zu zielen.',
    'Hat der Gegner den Ball, kannst du mit Rot <b>grätschen</b> und mit Blau den Spieler <b>wechseln</b>.',
  ], [
    'Geh nah ans Tor, bevor du schießt. Von weit weg hält der Torwart fast alles.',
    'Nach einer Grätsche bist du kurz langsam. Warte, bis du ganz nah dran bist.',
    'Lass den linken Daumen los, wenn ein Pass kommt. Dein Spieler läuft dann von selbst zum Ball.',
    'Mit Tastatur: Pfeiltasten zum Laufen, Leertaste für Schuss, X für Pass.',
  ], 'Spielen'],
  elfmeter: ['Elfmeterpokal', 'Du schießt Elfmeter und hältst sie auch. Gewinnst du vier Runden, gehört dir der Pokal.', [
    'Such aus, wer für den VfB schießt und wer für den VfB hält. Dann tipp auf <b>Anpfiff</b>.',
    'Schießt du, steht der Torwart vom Gegner im Tor. Du siehst ihn unten rechts.',
    '<b>Schießen:</b> Leg den Finger aufs Tor und lass ihn liegen. Ein Ring wird größer und kleiner.',
    'Lass los, wenn der Ring ganz klein ist. Dann geht der Ball genau dorthin, wo du zielst.',
    '<b>Halten:</b> Warte, bis der Gegner schießt. Dann tipp schnell dorthin, wo der Ball hinfliegt.',
    'Jeder schießt fünfmal. Steht es dann gleich, geht es weiter, bis einer vorne liegt.',
  ], [
    'Schieß nicht immer in dieselbe Ecke. Der Torwart merkt sich das!',
    'Ziel nicht zu nah an den Pfosten, sonst geht der Ball vorbei.',
  ], 'Spielen'],
  quartett: ['Quartett', 'Du spielst mit Spielerkarten gegen den Computer. Wer am Ende mehr Karten hat, gewinnt.', [
    'Such aus, wie schwer es sein soll. Fang am besten mit <b>Leicht</b> an.',
    'Schau dir deine Karte an. Die Karte vom Computer ist noch verdeckt.',
    'Bist du dran, tipp auf den Wert, der bei dir am besten ist, zum Beispiel <b>Bundesliga-Tore</b>.',
    'Beide Karten werden verglichen. Der bessere Wert gewinnt beide Karten.',
    'Wer gewinnt, darf den nächsten Wert aussuchen.',
    'Sind beide gleich, kommen die Karten in den Topf. Wer die nächste Runde gewinnt, bekommt alle.',
  ], [
    'Bei <b>Leicht</b> zeigen grüne Balken, wie gut ein Wert ist. Nimm den längsten!',
    'Torhüter laufen wenig. Nimm bei ihnen lieber nicht die Kilometer.',
    'Bei den gelben Karten gewinnt, wer <b>weniger</b> hat. Bei „Geboren“ gewinnt der <b>ältere</b> Spieler.',
    'Spieler aus deinem Stickeralbum kommen in deinen Stapel.',
  ], 'Spielen'],
  abwehr: ['Abwehrschlacht', 'Die Gegner laufen auf dem Weg zu deinem Tor. Halte sie auf! Nach 10 Gegentoren ist Schluss.', [
    'Tipp unten einen Helfer an. Die gelbe Zahl zeigt, wie viele Taler er kostet.',
    'Tipp auf den Rasen neben dem Weg. Dort steht dann dein Helfer.',
    'Tipp unten rechts auf <b>Welle 1</b>. Jetzt kommen die Gegner, und deine Helfer schießen von allein.',
    'Für jeden Gegner, den du stoppst, bekommst du Taler. Damit holst du neue Helfer.',
    'Tipp einen Helfer an, um ihn stärker zu machen oder zu verkaufen.',
  ], [
    'Die Gegner werden schnell stärker. Verstärke deine besten Helfer rechtzeitig.',
    'Stell Helfer an die Kurven vom Weg. Dort treffen sie die Gegner länger.',
    'Die Fankurve macht Gegner langsam. Stell sie neben einen Verteidiger.',
    'In jeder fünften Welle kommt ein ganz Großer. Er zählt für 3 Gegentore.',
    'Mit <b>1x</b> schaltest du auf doppeltes Tempo.',
  ], 'Spielen'],
  torwand: ['Torwand', 'Du hast sechs Schüsse. Die ersten drei gehen unten ins Loch, die letzten drei oben.', [
    'Das Loch mit dem gelben Rand ist dran.',
    'Ein Strich wandert hin und her. Tipp, wenn er mitten durch das Loch geht.',
    'Dann wandert ein zweiter Strich hoch und runter. Tipp wieder, wenn er mitten durch das Loch geht.',
    'Dein Schuss geht dorthin, wo sich die zwei Striche kreuzen.',
  ], ['Schau erst ein paar Mal zu, bevor du tippst. Du hast Zeit.'], 'Spielen'],
  hochhalten: ['Hochhalten', 'Halte den Ball in der Luft. Fällt er auf den Boden, ist das Spiel vorbei.', [
    'Tipp den Ball an. Er springt hoch.',
    'Tipp ihn wieder an, bevor er unten ankommt.',
    'Nach 10 Berührungen kommt etwas anderes, zum Beispiel eine Brezel oder eine Ente.',
    'Triff mit dem Ball den gelben Kreis. Dann bekommst du 3 Punkte extra.',
  ], [
    'Tippst du links auf den Ball, fliegt er nach rechts. Tippst du rechts, fliegt er nach links.',
    'Ein Ballon fällt langsam, eine Melone schnell.',
  ], 'Spielen'],
  werbinich: ['Wer bin ich?', 'Ein Spielerfoto ist zuerst ganz unscharf. Errate, wer es ist!', [
    'Such aus, ob du nur VfB-Spieler oder Spieler aus der ganzen Bundesliga raten willst.',
    'Schau das Bild an. Es wird langsam schärfer.',
    'Tipp auf einen von vier Namen, sobald du dir sicher bist.',
    'Du startest bei 10 Punkten. Je länger du wartest, desto weniger werden es. Es kommen 10 Bilder.',
  ], ['Ein falscher Name gibt keine Punkte. Raten lohnt sich also nur, wenn du fast sicher bist.', 'Achte auf Haare und Bart. Die erkennst du zuerst.'], 'Spielen'],
  trikot: ['Trikot-Designer', 'Hier machst du dein eigenes Trikot.', [
    'Such ein Muster aus, zum Beispiel Streifen oder Punkte.',
    'Tipp auf die Farben für Trikot, Muster und Hose.',
    'Schreib deinen Namen und deine Nummer hinein. Sie stehen hinten drauf.',
    'Fertig! Es wird von allein gespeichert, und deine Mannschaft trägt es in den Spielen.',
  ], ['<b>Überrasch mich</b> würfelt ein Trikot aus.', 'Mit <b>VfB-Trikot</b> bekommst du das normale Trikot zurück.'], 'Spielen'],
  fritzle: ['Fritzle', 'Kümmere dich um Fritzle, damit es ihm gut geht.', [
    'Die drei Balken zeigen, ob er satt, fit und gut gelaunt ist.',
    'Gib ihm etwas zu essen. Das kostet ein paar Münzen.',
    'Tipp auf <b>Training</b> und dann schnell auf die Bälle.',
    'Tipp auf Fritzle, um ihn zu kraulen.',
    'Kauf ihm etwas zum Anziehen, zum Beispiel eine Sonnenbrille. Er trägt es auch auf der Startseite.',
  ], ['Sind alle drei Balken fast voll, schenkt er dir einmal am Tag 20 Münzen.', 'Hast du mal keine Zeit? Kein Problem. Fritzle wartet auf dich, und ihm passiert nichts.'], 'Spielen'],

  lernen: ['Lernen und Üben', 'Hier übst du Mathe, Deutsch, Englisch und mehr. Dafür bekommst du Sticker.', [
    'Such dir ein Thema aus.',
    'Tipp auf <b>Lernkarten ansehen</b>, wenn du dir alles noch einmal erklären lassen willst.',
    'Tipp auf <b>Üben</b>. Dann kommen bis zu 10 Aufgaben.',
    'Nach deiner Antwort siehst du gleich, ob sie stimmt und warum.',
    'Für 10 richtige Antworten bekommst du ein Stickerpäckchen.',
  ], [
    'Fehler sind nicht schlimm. Du verlierst dadurch keine Münzen und keine Sticker.',
    'Eine Aufgabe „sitzt“, wenn du sie zweimal nacheinander richtig hast.',
  ], 'Lernen'],
  faenger: ['Ballfänger', 'Fang so viele Bälle, wie du kannst. Eine Runde dauert 40 Sekunden.', [
    'Beantworte erst drei Fragen richtig. Dann geht das Spiel los.',
    'Leg den Finger auf den Bildschirm und schieb ihn nach links und rechts. Deine Figur läuft mit.',
    'Fang die Bälle.',
    'Weich den roten Karten aus. Jede kostet ein Herz, und du hast drei Herzen.',
  ], ['Ein Ball, der auf den Boden fällt, kostet kein Herz. Weich also lieber der roten Karte aus.'], 'Lernen'],
  flug: ['Himmelsflug', 'Flieg durch den Himmel und sammle Sterne. Eine Runde dauert 40 Sekunden.', [
    'Beantworte erst drei Fragen richtig. Dann geht das Spiel los.',
    'Finger drauf und halten: Du fliegst hoch.',
    'Finger weg: Du sinkst.',
    'Sammle Sterne und weich den Gewitterwolken aus. Jede Wolke kostet ein Herz, und du hast drei Herzen.',
  ], ['Tipp oft und kurz. Dann fliegst du ruhiger.'], 'Lernen'],
  jagd: ['Monsterjagd', 'Aus den Löchern schauen Monster und Küken. Erwisch nur die Monster! Eine Runde dauert 40 Sekunden.', [
    'Beantworte erst drei Fragen richtig. Dann geht das Spiel los.',
    'Tipp schnell auf jedes Monster, bevor es verschwindet.',
    'Tipp nicht auf die Küken. Jedes kostet ein Herz, und du hast drei Herzen.',
  ], ['Schau erst genau hin, dann tipp. Ein verpasstes Monster kostet kein Herz.'], 'Lernen'],
  sortieren: ['Sortier-Rennen', 'Karten fallen herunter. Leg jede in die richtige Kiste.', [
    'Such dir aus, was du sortieren willst.',
    'Lies die Karte, die herunterfällt.',
    'Tipp unten auf die passende Kiste, bevor die Karte dort ankommt.',
    'Ein Fehler oder eine zu späte Karte kostet ein Herz. Du hast drei Herzen.',
  ], ['Schau dir die Kisten an, bevor die erste Karte kommt.', 'Am Ende siehst du, was falsch war. So lernst du es für die nächste Runde.'], 'Lernen'],
  album: ['Stickeralbum', 'Sammle alle Spieler der Bundesliga. In jedem Päckchen sind 5 Sticker.', [
    'Tipp auf <b>Päckchen öffnen</b> und dann auf <b>Einkleben</b>.',
    'Tipp auf einen Verein. Dann siehst du, welche Spieler dir noch fehlen.',
    'Neue Päckchen bekommst du beim Lernen oder für 40 Münzen.',
    'Hast du 4 doppelte Sticker? Dann kannst du sie gegen einen tauschen, der dir fehlt.',
  ], [
    'Tipp auf einen Sticker. Dann erfährst du mehr über den Spieler.',
    'Beim Tauschen bekommst du immer einen Spieler von dem Verein, den du gerade offen hast.',
  ], 'Lernen'],

  live: ['Liga live', 'Hier siehst du echte Ergebnisse und die echte Tabelle. Der VfB ist rot markiert.', [
    'Oben suchst du den Wettbewerb aus, zum Beispiel Bundesliga oder DFB-Pokal.',
    'Mit <b>Früher</b> und <b>Später</b> blätterst du durch die Spieltage.',
    'Tipp auf ein Spiel. Dann siehst du, wer die Tore geschossen hat.',
    'Steht <b>läuft</b> dabei, wird gerade gespielt. Die App schaut jede Minute nach, ob es etwas Neues gibt.',
    'Ganz unten ist das <b>VfB-Fanradio</b>. Spielt der VfB, tipp auf das Dreieck und hör live zu.',
  ], ['Das Radio geht aus, wenn du Liga live verlässt.', 'Dafür braucht das iPad Internet. Ohne Internet siehst du den letzten Stand, den es noch kennt.'], 'Liga live'],
  spieltag: ['Nächstes Spiel und Tor-Alarm', 'Auf der Startseite siehst du, wie oft du noch schlafen musst, bis der VfB spielt.', [
    'Tipp auf das rote Feld über der Tabelle. Dann siehst du, wann und gegen wen gespielt wird.',
    'Lass die App offen, wenn der VfB spielt. Du kannst dabei ruhig etwas anderes spielen.',
    'Schießt der VfB ein Tor, regnet es Konfetti! Dein Spiel hält so lange an.',
    'Tipp auf den Bildschirm, um weiterzuspielen.',
  ], ['Der Alarm kommt manchmal ein paar Minuten später, weil erst jemand das Tor eintragen muss.', 'Am Spieltag trägt Fritzle seinen Schal.'], 'Liga live'],

  problem: ['Etwas klappt nicht', 'Keine Sorge, du kannst hier nichts kaputt machen.', [
    '<b>Du hörst nichts?</b> Schau, ob oben <b>Ton ist an</b> steht. Mach dann das iPad lauter.',
    '<b>Es kommen keine Ergebnisse?</b> Dann fehlt vielleicht das Internet. Spielen und lernen kannst du trotzdem.',
    '<b>Ein Spiel hängt?</b> Tipp auf <b>Zurück</b> und öffne es noch einmal.',
    '<b>Gar nichts geht mehr?</b> Schließ die App und öffne sie neu. Deine Sticker und Münzen bleiben da.',
    '<b>Klappt es immer noch nicht?</b> Frag einen Erwachsenen.',
  ], ['Lösch die App nicht vom iPad. Sonst können deine Sticker und Münzen weg sein.'], 'Hilfe'],
};

function hilfeText(thema) {
  const [titel, ziel, schritte, tipps] = HILFE[thema], liste = thema === 'problem' || thema === 'muenzen' ? 'ul' : 'ol';
  return `<div class="hilfetext"><h2>${titel}</h2><p>${ziel}</p><${liste}>${schritte.map(s => `<li>${s}</li>`).join('')}</${liste}>
    <div class="tipp"><h3>${tipps.length > 1 ? 'Tipps' : 'Tipp'}</h3>${tipps.map(t => `<p>${t}</p>`).join('')}</div></div>`;
}

/** Hilfe zur gerade offenen Seite, als Fenster über dem Spiel. Solange es offen ist, steht das Spiel still. */
function hilfeHier() {
  const thema = HILFE[offen] ? offen : offen.startsWith('kapitel-') ? 'lernen' : 'start';
  dialog(hilfeText(thema), [['Alles klar', null, true]]);
  $('dialogbox').scrollTop = 0;
}

spiele.hilfe = {
  titel: 'Hilfe',
  start(buehne) {
    let gruppe = '';
    const knoepfe = Object.entries(HILFE).map(([k, h]) => {
      const kopf = h[4] !== gruppe && h[4] !== 'Hilfe' && h[4] !== 'Liga live' ? `<h3>${h[4]}</h3>` : '';
      gruppe = h[4];
      return `${kopf}<button data-h="${k}">${h[0]}</button>`;
    }).join('');
    buehne.innerHTML = `<div class="hilfe"><nav aria-label="Themen">${knoepfe}</nav><article></article></div>`;
    const seite = buehne.querySelector('article');
    const zeige = thema => {
      const bild = BILDER[thema];
      seite.innerHTML = (bild ? '<canvas width="900" height="600"></canvas>' : `<div class="figur">${$('maskottchen').innerHTML}</div>`) + hilfeText(thema);
      if (bild) { const c = seite.firstChild.getContext('2d'); c.scale(3, 3); bild(c); }
      seite.scrollTop = 0;
      buehne.querySelectorAll('[data-h]').forEach(b => { const an = b.dataset.h === thema; b.classList.toggle('an', an); an ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    };
    buehne.querySelector('nav').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { ton.klick(); zeige(b.dataset.h); } };
    zeige('start');
  },
};
