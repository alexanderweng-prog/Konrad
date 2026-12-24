kapitel({
  id: "konrad-mathe-rechengesetze",
  fuer: ["konrad"],
  fach: "Mathe",
  titel: "Rechenregeln und Rechengesetze",
  icon: "🧮",
  karten: [
    { titel: "Reihenfolge", zeige: "20 − (2 + 3) · 2 = 10", text: "1. Klammern zuerst: 2 + 3 = 5\n2. Dann Punktrechnung: 5 · 2 = 10\n3. Zuletzt Strichrechnung: 20 − 10 = 10\nBei gleichrangigen Rechnungen gehst du von links nach rechts.", merksatz: "Klammer vor Punkt vor Strich." },
    { titel: "Kommutativgesetz", zeige: "a + b = b + a\na · b = b · a", text: "Beim Addieren und Multiplizieren darfst du die Zahlen vertauschen. Beim Subtrahieren und Dividieren geht das nicht.", merksatz: "Kommutativgesetz = Vertauschungsgesetz" },
    { titel: "Assoziativgesetz", zeige: "(a + b) + c = a + (b + c)\n(a · b) · c = a · (b · c)", text: "Bei reinen Summen oder reinen Produkten darfst du Klammern beliebig setzen.\nBeispiel: 17 + (83 + 49) = (17 + 83) + 49 = 100 + 49 = 149", merksatz: "Assoziativgesetz = Verbindungsgesetz" },
    { titel: "Distributivgesetz", zeige: "a · (b + c) = a · b + a · c", text: "Ausmultiplizieren: 7 · (100 + 2) = 700 + 14 = 714\nAusklammern: 13 · 6 + 13 · 4 = 13 · (6 + 4) = 130", merksatz: "Distributivgesetz = Verteilungsgesetz" },
    { titel: "Fachwörter", text: "Addieren: Summand + Summand = Summe\nSubtrahieren: Minuend − Subtrahend = Differenz\nMultiplizieren: Faktor · Faktor = Produkt\nDividieren: Dividend : Divisor = Quotient", merksatz: "Summe, Differenz, Produkt und Quotient sind die Ergebnisse." }
  ],
  uebungen: [
    { typ: "zahl", frage: "Berechne: 8 + 4 · 5", rechnung: "8+4*5", antwort: 28, erklaerung: "Punkt vor Strich: 4 · 5 = 20, dann 8 + 20 = 28." },
    { typ: "zahl", frage: "Berechne: (8 + 4) · 5", rechnung: "(8+4)*5", antwort: 60, erklaerung: "Klammer zuerst: 12 · 5 = 60." },
    { typ: "zahl", frage: "Berechne: 50 − 18 + 12", rechnung: "50-18+12", antwort: 44, schwierigkeit: 2, erklaerung: "Von links nach rechts: 32 + 12 = 44." },
    { typ: "zahl", frage: "Berechne: 100 − 60 : (4 + 8)", rechnung: "100-60/(4+8)", antwort: 95, schwierigkeit: 2, erklaerung: "4 + 8 = 12, dann 60 : 12 = 5, dann 100 − 5 = 95." },
    { typ: "zahl", frage: "Berechne: 3 · [20 − (5 + 9)]", rechnung: "3*(20-(5+9))", antwort: 18, schwierigkeit: 3, erklaerung: "Innere Klammer zuerst: 14. Dann 20 − 14 = 6 und 3 · 6 = 18." },
    { typ: "zahl", frage: "Rechne geschickt: 38 + 75 + 62", rechnung: "38+75+62", antwort: 175, erklaerung: "Vertauschen: 38 + 62 = 100, plus 75 ist 175." },
    { typ: "zahl", frage: "Rechne geschickt: 25 · 17 · 4", rechnung: "25*17*4", antwort: 1700, schwierigkeit: 2, erklaerung: "25 · 4 = 100, mal 17 ist 1.700." },
    { typ: "zahl", frage: "Rechne geschickt: 23 · 7 + 23 · 3", rechnung: "23*7+23*3", antwort: 230, schwierigkeit: 2, erklaerung: "Ausklammern: 23 · (7 + 3) = 23 · 10 = 230." },
    { typ: "zahl", frage: "Rechne geschickt: 8 · 99", rechnung: "8*99", antwort: 792, schwierigkeit: 2, erklaerung: "8 · (100 − 1) = 800 − 8 = 792." },
    { typ: "auswahl", frage: "Welches Gesetz wurde benutzt?", zeige: "6 · (10 + 3) = 6 · 10 + 6 · 3", optionen: ["Distributivgesetz", "Kommutativgesetz", "Assoziativgesetz"], richtig: 0, erklaerung: "Der Faktor 6 wird auf beide Summanden verteilt." },
    { typ: "auswahl", frage: "Welches Gesetz wurde benutzt?", zeige: "(9 · 5) · 2 = 9 · (5 · 2)", optionen: ["Distributivgesetz", "Kommutativgesetz", "Assoziativgesetz"], richtig: 2, erklaerung: "Nur die Klammer wurde versetzt, die Reihenfolge blieb gleich." },
    { typ: "mehrfach", frage: "Bei welchen Rechenarten darfst du die beiden Zahlen vertauschen?", optionen: ["Addition", "Subtraktion", "Multiplikation", "Division"], richtig: [0, 2], schwierigkeit: 2, erklaerung: "7 − 3 ist nicht 3 − 7, und 8 : 2 ist nicht 2 : 8." },
    { typ: "wort", frage: "Wie heißt das Ergebnis einer Multiplikation?", antwort: ["Produkt", "das Produkt"], erklaerung: "Faktor · Faktor = Produkt" },
    { typ: "wort", frage: "Wie heißt das Ergebnis einer Subtraktion?", antwort: ["Differenz", "die Differenz"], erklaerung: "Minuend − Subtrahend = Differenz" },
    { typ: "zahl", frage: "Berechne die Differenz aus 90 und dem Produkt von 6 und 7.", rechnung: "90-6*7", antwort: 48, schwierigkeit: 3, erklaerung: "90 − 6 · 7 = 90 − 42 = 48." },
    { typ: "zahl", frage: "Ein Heft kostet 2 €, ein Stift 3 €. 24 Kinder bekommen je ein Heft und einen Stift. Wie viel kostet das zusammen?", rechnung: "24*(2+3)", antwort: 120, einheit: "€", schwierigkeit: 2, erklaerung: "24 · (2 + 3) = 24 · 5 = 120." },
    { typ: "zuordnen", frage: "Welche Rechnung passt zum Text?", paare: [{ links: "Addiere 4 und 6 und multipliziere die Summe mit 3.", rechts: "(4 + 6) · 3" }, { links: "Addiere zu 4 das Produkt aus 6 und 3.", rechts: "4 + 6 · 3" }, { links: "Multipliziere 4 mit der Summe aus 6 und 3.", rechts: "4 · (6 + 3)" }], schwierigkeit: 3, erklaerung: "„Summe“ in einem Produkt braucht eine Klammer." }
  ],
  sortieren: [
    { titel: "Welches Rechengesetz?", kategorien: [
      { name: "Kommutativ", begriffe: ["3 + 9 = 9 + 3", "7 · 4 = 4 · 7", "12 + 5 = 5 + 12", "8 · 11 = 11 · 8"] },
      { name: "Assoziativ", begriffe: ["(2 + 8) + 5 = 2 + (8 + 5)", "(7 · 2) · 5 = 7 · (2 · 5)", "4 + (6 + 9) = (4 + 6) + 9", "3 · (4 · 25) = (3 · 4) · 25"] },
      { name: "Distributiv", begriffe: ["5 · (10 + 2) = 50 + 10", "9 · 7 + 9 · 3 = 9 · 10", "4 · (20 − 1) = 80 − 4", "6 · 8 + 6 · 2 = 6 · (8 + 2)"] }
    ] },
    { titel: "Was rechnest du zuerst?", kategorien: [
      { name: "Plus oder Minus", begriffe: ["(3 + 5) · 2", "12 : (6 − 2)", "7 · (1 + 9)", "9 − 4 + 6", "(15 − 5) : 2"] },
      { name: "Mal oder Geteilt", begriffe: ["3 + 5 · 2", "12 : 6 − 2", "7 · 1 + 9", "20 − 8 : 4", "2 + 3 · 3"] }
    ] }
  ]
});
