kapitel({
  id: "konrad-englisch-start", fuer: ["konrad"], fach: "Englisch", titel: "Simple present und Sportwörter", icon: "🇬🇧",
  karten: [
    { titel: "Simple present", zeige: "I play – he plays", text: "So sprichst du über Dinge, die man regelmäßig macht: I play football every day.\nBei he, she und it hängst du ein s an: She plays football every day.", merksatz: "He, she, it – das s muss mit." },
    { titel: "Verneinen und fragen", zeige: "I don't play. – He doesn't play.\nDo you play? – Does he play?", text: "Nach doesn't und does steht das Verb ohne s, denn das s steckt schon im does.", merksatz: "does + Verb ohne s" },
    { titel: "Sportwörter", text: "goal: Tor\ngoalkeeper: Torwart\nreferee: Schiedsrichter\nto win: gewinnen\nto lose: verlieren\nto score: ein Tor schießen\nmatch: Spiel\nteam: Mannschaft" }
  ],
  uebungen: [
    { typ: "auswahl", frage: "Was passt?", zeige: "She ___ football every Sunday.", optionen: ["plays", "play", "playing", "do play"], richtig: 0, erklaerung: "He, she, it: das s muss mit." },
    { typ: "auswahl", frage: "Was passt?", zeige: "They ___ in Stuttgart.", optionen: ["live", "lives", "living", "does live"], richtig: 0, erklaerung: "Bei they bleibt das Verb ohne s." },
    { typ: "auswahl", frage: "Was passt?", zeige: "He ___ like tennis.", optionen: ["doesn't", "don't", "isn't", "not"], richtig: 0, schwierigkeit: 2, erklaerung: "He doesn't like: verneint wird mit doesn't." },
    { typ: "auswahl", frage: "Was passt?", zeige: "___ you like pizza?", optionen: ["Do", "Does", "Are", "Is"], richtig: 0, erklaerung: "Bei you fragst du mit do." },
    { typ: "auswahl", frage: "Welcher Satz ist richtig?", optionen: ["Does he play the guitar?", "Does he plays the guitar?", "Do he play the guitar?", "Is he play the guitar?"], richtig: 0, schwierigkeit: 3, erklaerung: "does + Verb ohne s" },
    { typ: "wort", frage: "Wie heißt „Torwart“ auf Englisch?", antwort: ["goalkeeper", "keeper", "the goalkeeper", "goalie"], grossKleinEgal: true, erklaerung: "goal + keeper: jemand, der das Tor bewacht." },
    { typ: "wort", frage: "Wie heißt „gewinnen“ auf Englisch?", antwort: ["win", "to win"], grossKleinEgal: true, erklaerung: "to win, das Gegenteil ist to lose." },
    { typ: "wort", frage: "Wie heißt „Mannschaft“ auf Englisch?", antwort: ["team", "the team"], grossKleinEgal: true, erklaerung: "team" },
    { typ: "wort", frage: "Setze ein: My brother ___ (watch) every match.", antwort: ["watches"], grossKleinEgal: true, schwierigkeit: 3, erklaerung: "Nach ch hängst du es an: watches." },
    { typ: "zuordnen", frage: "Was gehört zusammen?", paare: [{ links: "referee", rechts: "Schiedsrichter" }, { links: "goal", rechts: "Tor" }, { links: "to lose", rechts: "verlieren" }, { links: "match", rechts: "Spiel" }], erklaerung: "Diese Wörter hörst du in jeder englischen Übertragung." }
  ],
  sortieren: [
    { titel: "do oder does?", kategorien: [
      { name: "do", begriffe: ["I", "you", "we", "they", "my friends"] },
      { name: "does", begriffe: ["he", "she", "it", "my sister", "the team captain"] }
    ] }
  ]
});
