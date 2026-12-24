kapitel({
  id: "konrad-sport-quiz", fuer: ["konrad"], fach: "Sport", titel: "Sportquiz", icon: "🏆",
  karten: [
    { titel: "VfB Stuttgart", text: "Gegründet 1893, zu Hause in Stuttgart-Bad Cannstatt.\nDeutscher Meister: 1950, 1952, 1984, 1992 und 2007.\nDFB-Pokalsieger unter anderem 1954, 1958, 1997 und 2025." },
    { titel: "Puls und Training", text: "Beim Sport schlägt das Herz schneller, damit die Muskeln mehr Sauerstoff bekommen. Den Puls fühlst du am Handgelenk oder am Hals.", merksatz: "15 Sekunden zählen, mal 4: So viele Schläge pro Minute." }
  ],
  uebungen: [
    { typ: "zahl", frage: "In welchem Jahr wurde der VfB Stuttgart gegründet?", antwort: 1893, erklaerung: "Die 1893 steht in vielen Fangesängen." },
    { typ: "auswahl", frage: "In welchem Jahr wurde der VfB zuletzt vor 2010 Deutscher Meister?", optionen: ["2007", "2003", "1997", "2009"], richtig: 0, erklaerung: "2007 unter Trainer Armin Veh." },
    { typ: "auswahl", frage: "Gegen wen gewann der VfB 2025 das DFB-Pokalfinale?", optionen: ["Arminia Bielefeld", "RB Leipzig", "Bayer Leverkusen", "1. FC Kaiserslautern"], richtig: 0, schwierigkeit: 2, erklaerung: "4:2 in Berlin gegen den damaligen Drittligisten." },
    { typ: "auswahl", frage: "Wie weit ist der Elfmeterpunkt vom Tor entfernt?", optionen: ["11 Meter", "9 Meter", "12 Meter", "16 Meter"], richtig: 0, erklaerung: "Genau 11 Meter, daher der Name." },
    { typ: "zahl", frage: "Wie viele Spieler einer Volleyballmannschaft stehen auf dem Feld?", antwort: 6, erklaerung: "Drei vorne, drei hinten." },
    { typ: "zahl", frage: "Wie viele Spieler einer Handballmannschaft stehen auf dem Feld, mit Torwart?", antwort: 7, erklaerung: "Sechs Feldspieler und ein Torwart." },
    { typ: "zahl", frage: "Wie viele Spieler einer Basketballmannschaft stehen auf dem Feld?", antwort: 5, erklaerung: "Fünf gegen fünf." },
    { typ: "auswahl", frage: "Wie viele Ringe hat das olympische Zeichen?", optionen: ["5", "4", "6", "7"], richtig: 0, erklaerung: "Die Ringe stehen für die fünf Erdteile." },
    { typ: "auswahl", frage: "Wie lang ist ein Marathon ungefähr?", optionen: ["42 km", "21 km", "50 km", "35 km"], richtig: 0, erklaerung: "Genau 42,195 km." },
    { typ: "auswahl", frage: "Was passiert bei zwei Gelben Karten in einem Spiel?", optionen: ["Gelb-Rot, der Spieler muss raus", "Es gibt Elfmeter", "Fünf Minuten Pause", "Nichts"], richtig: 0, erklaerung: "Die zweite Gelbe Karte führt zum Platzverweis." },
    { typ: "zahl", frage: "Du zählst in 15 Sekunden 30 Herzschläge. Wie hoch ist dein Puls pro Minute?", rechnung: "30*4", antwort: 120, schwierigkeit: 2, erklaerung: "15 s passen viermal in eine Minute: 30 · 4 = 120." },
    { typ: "auswahl", frage: "In welcher Sportart gibt es den Butterfly?", optionen: ["Schwimmen", "Turnen", "Judo", "Rudern"], richtig: 0, erklaerung: "Auf Deutsch heißt der Schwimmstil Schmetterling." },
    { typ: "auswahl", frage: "Wie viele Punkte bringt ein Wurf von hinter der Dreierlinie im Basketball?", optionen: ["3", "2", "1", "4"], richtig: 0, erklaerung: "Näher am Korb sind es 2, beim Freiwurf 1." },
    { typ: "mehrfach", frage: "Welche Sportarten sind Rückschlagspiele?", optionen: ["Tennis", "Badminton", "Tischtennis", "Handball"], richtig: [0, 1, 2], schwierigkeit: 2, erklaerung: "Dort schlägst du den Ball oder Federball zum Gegner zurück." }
  ],
  sortieren: [
    { titel: "Mit Ball oder ohne?", kategorien: [
      { name: "mit Ball", begriffe: ["Handball", "Volleyball", "Tennis", "Wasserball", "Rugby"] },
      { name: "ohne Ball", begriffe: ["Eishockey", "Badminton", "Judo", "Weitsprung", "Rudern"] }
    ] }
  ]
});
