kapitel({
  id: "konrad-deutsch-wortarten", fuer: ["konrad"], fach: "Deutsch", titel: "Wortarten und Fälle", icon: "✏️",
  karten: [
    { titel: "Die wichtigsten Wortarten", text: "Nomen: Ball, Freude, Stadion\nVerb: laufen, schießen, sein\nAdjektiv: schnell, rot, müde\nArtikel: der, die, das, ein, eine\nPronomen: ich, er, mein, dieser\nPräposition: auf, unter, neben, mit", merksatz: "Nomen und Satzanfänge schreibst du groß." },
    { titel: "Die vier Fälle", zeige: "Nominativ: Wer oder was?\nGenitiv: Wessen?\nDativ: Wem?\nAkkusativ: Wen oder was?", text: "Der Torwart hält. (Wer hält?)\nDas Trikot des Torwarts ist gelb. (Wessen Trikot?)\nIch gratuliere dem Torwart. (Wem gratuliere ich?)\nIch sehe den Torwart. (Wen sehe ich?)", merksatz: "Mit der Frage findest du den Fall." },
    { titel: "Die Zeitformen", text: "Präsens: er schießt\nPräteritum: er schoss\nPerfekt: er hat geschossen\nPlusquamperfekt: er hatte geschossen\nFutur I: er wird schießen", merksatz: "Beim Erzählen mündlich oft Perfekt, schriftlich Präteritum." }
  ],
  uebungen: [
    { typ: "auswahl", frage: "Welche Wortart ist „schnell“?", zeige: "Der Stürmer ist schnell.", optionen: ["Adjektiv", "Verb", "Nomen", "Pronomen"], richtig: 0, erklaerung: "Du kannst es steigern: schnell, schneller, am schnellsten." },
    { typ: "auswahl", frage: "Welche Wortart ist „neben“?", zeige: "Der Ball liegt neben dem Tor.", optionen: ["Präposition", "Adjektiv", "Artikel", "Verb"], richtig: 0, erklaerung: "Präpositionen sagen zum Beispiel, wo etwas ist." },
    { typ: "auswahl", frage: "Welche Wortart ist „er“?", zeige: "Leo rennt los, denn er sieht den Ball.", optionen: ["Pronomen", "Artikel", "Nomen", "Präposition"], richtig: 0, erklaerung: "„er“ steht für das Nomen Leo." },
    { typ: "auswahl", frage: "In welchem Fall steht „dem Trainer“?", zeige: "Der Spieler hört dem Trainer zu.", optionen: ["Dativ", "Akkusativ", "Genitiv", "Nominativ"], richtig: 0, erklaerung: "Wem hört der Spieler zu? Dem Trainer." },
    { typ: "auswahl", frage: "In welchem Fall steht „den Pokal“?", zeige: "Die Mannschaft holt den Pokal.", optionen: ["Akkusativ", "Dativ", "Genitiv", "Nominativ"], richtig: 0, erklaerung: "Wen oder was holt sie? Den Pokal." },
    { typ: "auswahl", frage: "In welchem Fall steht „der Mannschaft“?", zeige: "Die Fans der Mannschaft singen.", optionen: ["Genitiv", "Dativ", "Akkusativ", "Nominativ"], richtig: 0, schwierigkeit: 2, erklaerung: "Wessen Fans singen? Die der Mannschaft." },
    { typ: "auswahl", frage: "In welchem Fall steht „der Ball“?", zeige: "Im Netz zappelt der Ball.", optionen: ["Nominativ", "Akkusativ", "Dativ", "Genitiv"], richtig: 0, schwierigkeit: 2, erklaerung: "Wer oder was zappelt? Der Ball. Das Subjekt muss nicht vorne stehen." },
    { typ: "wort", frage: "Setze ins Präteritum: er läuft", antwort: ["er lief", "lief"], grossKleinEgal: true, erklaerung: "laufen, lief, gelaufen" },
    { typ: "wort", frage: "Setze ins Präteritum: sie gewinnt", antwort: ["sie gewann", "gewann"], grossKleinEgal: true, erklaerung: "gewinnen, gewann, gewonnen" },
    { typ: "wort", frage: "Setze ins Perfekt: er fängt", antwort: ["er hat gefangen", "hat gefangen"], grossKleinEgal: true, schwierigkeit: 2, erklaerung: "Perfekt: haben oder sein + Partizip II." },
    { typ: "auswahl", frage: "Welche Zeitform ist das?", zeige: "Sie hatte den Ball schon gefangen.", optionen: ["Plusquamperfekt", "Perfekt", "Präteritum", "Futur I"], richtig: 0, schwierigkeit: 3, erklaerung: "hatte + Partizip II = Plusquamperfekt." },
    { typ: "zuordnen", frage: "Welche Frage gehört zu welchem Fall?", paare: [{ links: "Nominativ", rechts: "Wer oder was?" }, { links: "Genitiv", rechts: "Wessen?" }, { links: "Dativ", rechts: "Wem?" }, { links: "Akkusativ", rechts: "Wen oder was?" }], erklaerung: "Diese vier Fragen helfen dir bei jedem Satz." }
  ],
  sortieren: [
    { titel: "Welche Wortart?", kategorien: [
      { name: "Nomen", begriffe: ["Freude", "Stadion", "Mut", "Tor", "Training"] },
      { name: "Verb", begriffe: ["schießen", "jubeln", "sein", "rennen", "halten"] },
      { name: "Adjektiv", begriffe: ["rot", "müde", "fair", "stark", "laut"] }
    ] }
  ]
});
