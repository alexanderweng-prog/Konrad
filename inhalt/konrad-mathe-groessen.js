kapitel({
  id: "konrad-mathe-groessen",
  fuer: ["konrad"],
  fach: "Mathe",
  titel: "Größen und Einheiten",
  icon: "📏",
  karten: [
    { titel: "Längen", zeige: "1 km = 1.000 m\n1 m = 10 dm = 100 cm\n1 cm = 10 mm", text: "Von Meter bis Millimeter ist die Umrechnungszahl zur nächsten Einheit immer 10. Von Kilometer zu Meter ist sie 1.000.", merksatz: "Kleinere Einheit: malnehmen. Größere Einheit: teilen." },
    { titel: "Masse", zeige: "1 t = 1.000 kg\n1 kg = 1.000 g\n1 g = 1.000 mg", text: "Bei der Masse ist die Umrechnungszahl immer 1.000. Im Alltag sagt man oft „Gewicht“.\nBeispiel: 4 kg = 4.000 g", merksatz: "Masse: immer mal oder geteilt durch 1.000." },
    { titel: "Zeit", zeige: "1 Tag = 24 h\n1 h = 60 min\n1 min = 60 s", text: "Bei der Zeit rechnest du nicht mit 10 oder 100.\nBeispiel: 1,5 h sind 90 min und nicht 150 min.", merksatz: "Eine halbe Stunde sind 30 Minuten, also 0,5 h." },
    { titel: "Kommaschreibweise", zeige: "3 m 45 cm = 3,45 m\n3 m 5 cm = 3,05 m", text: "Das Komma trennt die Einheiten. Fehlt eine Stelle, schreibst du eine Null. 5 cm sind 0 dm und 5 cm, darum 3,05 m.", merksatz: "Leere Stellen mit Null füllen." },
    { titel: "Mit Größen rechnen", zeige: "2 kg − 350 g\n= 2.000 g − 350 g = 1.650 g", text: "Addieren und subtrahieren kannst du nur bei gleicher Einheit. Wandle also zuerst um.", merksatz: "Erst gleiche Einheit, dann rechnen." }
  ],
  uebungen: [
    { typ: "zahl", frage: "Wandle in Meter um.", zeige: "4 km", rechnung: "4*1000", antwort: 4000, einheit: "m", erklaerung: "1 km = 1.000 m, also 4 · 1.000 = 4.000." },
    { typ: "zahl", frage: "Wandle in Meter um.", zeige: "350 cm", rechnung: "350/100", antwort: 3.5, einheit: "m", erklaerung: "100 cm = 1 m, also 350 : 100 = 3,5." },
    { typ: "zahl", frage: "Wandle in Millimeter um.", zeige: "7 cm", rechnung: "7*10", antwort: 70, einheit: "mm", erklaerung: "1 cm = 10 mm, also 7 · 10 = 70." },
    { typ: "zahl", frage: "Wandle in Gramm um.", zeige: "6 kg", rechnung: "6*1000", antwort: 6000, einheit: "g", erklaerung: "1 kg = 1.000 g, also 6 · 1.000 = 6.000." },
    { typ: "zahl", frage: "Wandle in Minuten um.", zeige: "3 h", rechnung: "3*60", antwort: 180, einheit: "min", erklaerung: "1 h = 60 min, also 3 · 60 = 180." },
    { typ: "zahl", frage: "Wandle in Sekunden um.", zeige: "5 min", rechnung: "5*60", antwort: 300, einheit: "s", erklaerung: "1 min = 60 s, also 5 · 60 = 300." },
    { typ: "zuordnen", frage: "Welche Größe passt?", paare: [{ links: "Länge eines Bleistifts", rechts: "17 cm" }, { links: "Höhe einer Tür", rechts: "2 m" }, { links: "Dicke einer Münze", rechts: "2 mm" }, { links: "Masse eines Autos", rechts: "1,5 t" }], erklaerung: "Stell dir die Gegenstände vor: Eine Münze ist wenige Millimeter dick, ein Auto wiegt mehr als eine Tonne." },
    { typ: "zahl", frage: "Wandle in Kilogramm um.", zeige: "2,5 t", rechnung: "2.5*1000", antwort: 2500, einheit: "kg", schwierigkeit: 2, erklaerung: "1 t = 1.000 kg, also 2,5 · 1.000 = 2.500." },
    { typ: "zahl", frage: "Wandle in Minuten um.", zeige: "2 h 15 min", rechnung: "2*60+15", antwort: 135, einheit: "min", schwierigkeit: 2, erklaerung: "2 h = 120 min, dazu 15 min ergibt 135 min." },
    { typ: "zahl", frage: "Wandle in Zentimeter um.", zeige: "1,08 m", rechnung: "1.08*100", antwort: 108, einheit: "cm", schwierigkeit: 2, erklaerung: "1 m = 100 cm, dazu 8 cm. Die Null steht für 0 dm." },
    { typ: "zahl", frage: "Wandle in Gramm um.", zeige: "0,75 kg", rechnung: "0.75*1000", antwort: 750, einheit: "g", schwierigkeit: 2, erklaerung: "0,75 · 1.000 = 750. Das sind drei Viertel von einem Kilogramm." },
    { typ: "zahl", frage: "Wandle in Zentimeter um.", zeige: "45 mm", rechnung: "45/10", antwort: 4.5, einheit: "cm", schwierigkeit: 2, erklaerung: "10 mm = 1 cm, also 45 : 10 = 4,5." },
    { typ: "auswahl", frage: "Welche Schreibweise ist richtig?", zeige: "3 m 5 cm = ?", optionen: ["3,05 m", "3,5 m", "30,5 m", "3,005 m"], richtig: 0, schwierigkeit: 2, erklaerung: "5 cm sind 0 dm und 5 cm, also 3,05 m. 3,5 m wären 3 m 50 cm." },
    { typ: "zahl", frage: "Berechne in Kilometern.", zeige: "3,2 km + 800 m", rechnung: "3.2+800/1000", antwort: 4, einheit: "km", schwierigkeit: 2, erklaerung: "800 m = 0,8 km. 3,2 km + 0,8 km = 4 km." },
    { typ: "zahl", frage: "Berechne in Gramm.", zeige: "5 kg − 1.400 g", rechnung: "5*1000-1400", antwort: 3600, einheit: "g", schwierigkeit: 2, erklaerung: "5 kg = 5.000 g. 5.000 g − 1.400 g = 3.600 g." },
    { typ: "auswahl", frage: "Welche Strecke ist am längsten?", optionen: ["0,5 km", "450 m", "4.900 dm", "5.000 cm"], richtig: 0, schwierigkeit: 3, erklaerung: "In Metern: 500 m, 450 m, 490 m und 50 m." },
    { typ: "zahl", frage: "Ein Zug fährt um 9:48 Uhr ab und kommt um 11:15 Uhr an. Wie viele Minuten dauert die Fahrt?", rechnung: "(11*60+15)-(9*60+48)", antwort: 87, einheit: "min", schwierigkeit: 3, erklaerung: "Bis 10:00 Uhr sind es 12 min, bis 11:00 Uhr 60 min, bis 11:15 Uhr 15 min. Zusammen 87 min." },
    { typ: "zahl", frage: "Eine Stadionrunde ist 400 m lang. Wie viele Runden sind 5 km?", rechnung: "5*1000/400", antwort: 12.5, schwierigkeit: 3, erklaerung: "5 km = 5.000 m. 5.000 : 400 = 12,5. Das sind zwölfeinhalb Runden." },
    { typ: "zahl", frage: "In einer Kiste stehen 12 Gläser. Jedes wiegt 750 g. Wie viele Kilogramm wiegen alle Gläser zusammen?", rechnung: "12*750/1000", antwort: 9, einheit: "kg", schwierigkeit: 3, erklaerung: "12 · 750 g = 9.000 g = 9 kg." }
  ],
  sortieren: [
    { titel: "Was wird gemessen?", kategorien: [
      { name: "Länge", begriffe: ["Kilometer", "Dezimeter", "Millimeter", "Meter"] },
      { name: "Masse", begriffe: ["Tonne", "Kilogramm", "Gramm", "Milligramm"] },
      { name: "Zeit", begriffe: ["Stunde", "Minute", "Sekunde", "Tag"] }
    ] },
    { titel: "Kürzer oder länger als 1 m?", kategorien: [
      { name: "kürzer als 1 m", begriffe: ["95 cm", "8 dm", "750 mm", "0,9 m", "0,0005 km"] },
      { name: "länger als 1 m", begriffe: ["105 cm", "12 dm", "1.200 mm", "1,1 m", "0,002 km"] }
    ] }
  ]
});
