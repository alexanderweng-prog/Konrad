'use strict';
// Kader 3. Liga 2026/27 für den Liga-Manager. Quelle: sportschau.de, Stand 1. Januar 2027. Spieler ab Jahrgang 2008 fehlen bewusst, weil sie noch minderjährig sein können.
// Format je Position: "Nummer Name TTMMJJ Stärke|…" (Nummer 0 = noch keine); die Stärken sind ausgedacht.
const KADER_BL3 = {
  'viktoria-koln': {
    T: '1 Arne Schulz 230303 63|12 David Wyciok 220807 58|36 Oskar Hill 080506 57',
    A: '15 Christoph Greger 140197 62|17 Marco Pledl 131200 63|18 Tim Kloss 050604 58|19 Meiko Sponsel 280202 56|22 Verthomy Boboy 190403 60|26 Kilian Jakob 250198 58|28 Pascal Fallmann 071103 62|39 Felix Albers 100107 54',
    M: '6 Tobias Eisenhuth 210901 62|8 Taylan Duman 300797 63|11 Eric Gueye 101199 62|16 Niklas Jahn 260704 60|20 Niklas Swider 050107 55|21 Lucas Wolf 280801 58|24 Jason Amann 130305 56|37 Noah Maboulou 160105 54|44 Niklas Castelle 270802 57',
    S: '7 Yannick Tonye 180904 62|9 Jakob Sachse 200406 57|10 David Otto 030399 63|25 Diego Perri 200907 55|30 Alexander Prokopenko 050102 56' },
  'msv-duisburg': {
    T: '1 Maximilian Braune 060703 64|21 Laurenz Jennissen 091207 58|33 Toni Stahl 170999 58',
    A: '3 Frederik Christensen 070602 64|4 Martin Ens 201201 63|5 Tobias Fleckstein 240499 61|20 Niklas Jessen 040903 58|27 Can Coskun 260398 60|29 Joshua Bitter 010197 63|40 Ben Schlicke 311005 55|0 Sanoussy Ba 050104 57',
    M: '6 Rasim Bulić 101200 58|7 Jakob Bookjans 210700 61|8 Aljaž Casar 170900 62|10 Christian Viet 270399 64|17 Max Besuschkow 310597 64|23 Jan-Simon Symalla 230105 57|37 Patrick Sussek 080200 57',
    S: '11 Dominik Kother 160300 60|14 Conor Noß 010101 57|19 Ramien Safi 171099 58|25 Dennis Borkowski 260102 56|26 Florian Krüger 130299 65|34 Jannik Zahmel 150403 54|39 Peter Remmert 090705 52|45 Lex Tyger Lobinger 220299 64' },
  'rot-weiss-essen': {
    T: '1 Jakob Golz 160898 63|35 Felix Wienand 270602 60|45 Romero Gerres 241007 57|0 Eric Verstappen 190594 58',
    A: '2 Michael Kostka 131203 62|6 Max Geschwill 070701 62|15 Ben Hüning 111104 58|19 Franci Bouebari 120903 57|23 José-Enrique Ríos-Alonso 130800 59|26 Ekin Çelebi 060600 62|32 Luca Bazzoli 011100 55|37 Jannik Hofmann 280202 64',
    M: '8 Tony Menzel 060305 61|14 Lucas Brumme 250999 64|16 Ruben Reisig 160396 64|22 Janne Sietan 080602 62|0 Nick Bätzner 150300 57|0 Paul Pöpperl 250203 60',
    S: '7 Aiman Dardari 210305 58|9 Jaka Potočnik 170605 56|10 Marvin Obuz 250102 64|11 Noah Pesch 180505 55|17 Semir Telalović 231299 58|18 Dickson Abiama 031198 64|20 Marek Janssen 150497 60' },
  'alemannia-aachen': {
    T: '1 Manuel Riemann 090988 62|22 Tom Hendriks 140502 56|23 Stefan Bajić 231201 56',
    A: '2 Petros Bagalianis 060201 60|3 Matti Wagner 070605 56|4 Dylan Leonard 300807 54|7 Lukas Scepanik 110494 60|15 Mika Hanraths 040699 60|21 Gideon Jung 120994 61|29 Kacper Koscierski 230607 52|30 Justin von der Hitz 221006 51|33 Marius Wegmann 030998 57|37 Joel da Silva Kiala 210104 56',
    M: '8 Louis Köster 250103 61|10 Mehdi Loune 140504 60|11 Meiko Wäschenbach 130104 60|28 Danilo Wiebe 220394 63|49 Mika Pobric 100607 55|0 Jonas Oehmichen 030304 57',
    S: '9 Daniel Starodid 120204 61|17 Fabio Torsiello 020205 53|18 Ken Izekor 240507 53|19 Nathan Bitumazala 101202 55|20 Georg Ermolaev 220905 54|27 Mika Schroers 040202 58|38 Valmir Sulejmani 010296 61' },
  '1-fc-saarbrucken': {
    T: '1 Matteo Bignetti 060504 62|23 Benjamin Lade 280606 57|33 Kevin Broll 230895 59',
    A: '3 Anton Bäuerle 300405 56|4 Siemen Voet 030200 62|7 Calogero Rizzuto 050192 62|13 Noël Atom 050105 55|21 Mladen Cvjetinovic 180903 58|26 Nikola Aracic 020900 60|28 Niko Bretschneider 100899 60|42 Philip Fahrner 020103 56',
    M: '5 Daniel Gleiber 010205 56|6 Patrick Sontheimer 030798 60|8 Gökdeniz Gürpüz 250206 56|10 Christian Kühlwetter 210496 62|14 Zac Shuaib 170307 54|15 Abdoulaye Kamara 061104 60|19 Sebastian Vasiliadis 041097 63|22 Kaan Caliskaner 031199 58|34 Nils Krämer 070907 54',
    S: '9 Kai Brünker 100694 59|11 Maurice Multhaup 151296 64|16 Seung-joon Lee 110804 57|17 Abed Nankishi 060702 55|20 Florian Pick 080995 63|30 Dominic Baumann 240495 52|31 Kelsey Owusu 190604 54|39 Patrick Schmidt 100993 52' },
  'hoffenheim-ii': {
    T: '27 Tobias Trautner 050395 60|32 Tim Philipp 211205 57|33 Nils Schlosser 010407 54',
    A: '4 Lars Strobl 150405 60|21 Timo Hildmann 011004 61|22 Tim Müller 230904 61|40 Santino Pistrol 260807 55|44 Maxime Ndong Penda 010307 58',
    M: '8 Diren Dağdeviren 080305 61|14 Florian Micheler 170505 61|15 Matthew Moore 270307 59|23 Alex Honajzer 200206 60',
    S: '9 Ben Opoku 020304 60|25 Konstantin Aleksa 250407 56|29 Blessing Makanda 140206 55|30 Nader El-Jindaoui 161196 61' },
  'fc-ingolstadt': {
    T: '1 Markus Ponath 130101 64|40 Rafael Eßlinger 071105 56|42 Valton Islami 150306 57|47 David Klein 270406 57',
    A: '2 Noel Lakatos 121207 55|4 Elias Decker 150306 56|6 Georgios Antzoulas 040200 62|15 Jonas Scholz 240199 62|19 Linus Rosenlöcher 090900 60|20 Yannick Deichmann 130894 62|23 Jasper Maljojoki 110602 57|27 Tomislav Bagarić 281206 54|32 Simon Lorenz 300397 56',
    M: '5 Emre Gül 090105 59|8 Fredrik Carlsen 011201 62|14 Max Plath 010705 54|18 Keanan Bennetts 090399 61|33 Davide Sekulovic 110904 56|34 Lukas Fröde 230195 61|37 Benjamin Kanurić 260203 57|41 Vinko Šapina 290695 61',
    S: '7 Jong-min Seo 090502 57|9 Mason Toye 161098 62|10 Dennis Kaygın 020404 57|11 Sejdo Durakov 070107 53|13 Lars Lokotsch 170596 64|16 Joseph Ganda 100397 54|17 Obed Ugondu 220402 55|28 Nishan Velupillay 070501 54|30 Ognjen Drakulic 260306 51' },
  'wehen-wiesbaden': {
    T: '16 Florian Stritzel 310194 61|31 Noah Brdar 110805 55|41 Finn Ludwig 100306 56',
    A: '5 Niklas May 100402 60|14 Michael Schultz 300593 55|15 Justin Janitzek 100204 59|17 Ben Nink 040707 54|18 Fabian Greilinger 130900 56|19 Florian Hübner 010391 61|24 Tim Neubert 230507 52|27 Jordy Gillekens 180200 58',
    M: '6 Gino Fechner 050997 60|11 Tarik Gözüsirin 080801 61|20 Ayoub Chaikhoun 220106 53|29 Philipp Hercher 210396 59|32 Raul Paula 250104 59|37 Max Brandt 020601 56|45 Ibrahim Ati Allah 270407 53|47 David Suárez 131100 57',
    S: '7 Lukas Schleimer 091299 54|8 Donny Bogićević 081001 57|9 Simon Stehle 170901 59|10 Robin Kalem 140702 55|21 Marcus Müller 200802 51|22 Roberto Massimo 121000 52|28 Moritz Flotho 260502 50|30 Sinan Karweina 290399 61' },
  'hansa-rostock': {
    T: '1 Luca Unbehaun 270201 63|25 Philipp Klewin 300993 59|30 Yannic Stein 170904 57|31 Jaaso Jantunen 310105 53|40 Erik Maurer 190706 56',
    A: '3 Florian Bohnert 091197 62|8 Ouassim Karada 211005 55|15 Ahmet Gürleyen 260499 56|16 Lukas Wallner 260403 61|17 Florian Carstens 081198 61|22 Leon Reichardt 280604 57|23 Franz Pfanne 101294 62|32 Niklas Kölle 171199 55',
    M: '4 Kenan Fatkić 200897 60|5 Marco Schuster 101095 63|6 Jonas Dirkner 150702 62|10 Paul Stock 080197 62|27 David Kopacz 290599 58|35 Maximilian Krauß 241196 58|42 Benno Dietze 150703 56|46 Robin Falk 060207 55',
    S: '7 Bernie Lennemann 250403 57|9 Andreas Voglsammer 090192 62|11 Emil Holten 080896 62|21 David Hummel 010102 54|29 Peter Kiedl 130104 55|36 Fiete Bock 230907 50|37 Miłosz Brzozowski 170904 54|41 Yannick Michaelis 010806 51|43 Leon Dajaku 120401 58' },
  'waldhof-mannheim': {
    T: '1 Thijmen Nijhuis 250798 61|16 Jan Niemann 050704 57|30 Lucien Hawryluk 051000 56|0 David Zimmer 151206 54',
    A: '3 Moritz Polte 220907 52|4 Tim Sechelmann 150199 60|5 Yannis Hör 050105 57|14 Oluwaseun Ogbemudia 180706 54|15 Claudio Kammerknecht 070799 59|17 Owono-Darnell Keumo 011007 51|24 Lukas Klünter 260596 59|25 Jid Okeke 111104 61|38 Mathias Heiligenstein 210300 53',
    M: '6 Joey Müller 300800 59|8 Maximilian Thalhammer 100797 60|12 Vincent Thill 040200 60|21 Julian Rieckmann 010800 54|22 Denis Kryeziu 190906 53|27 Adama Diakhaby 050796 58|28 Diego Michel 161097 57|33 Arlind Rexhepi 280703 53|39 Milo Bauer 101007 51',
    S: '7 Lovis Bierschenk 220505 51|9 Gonçalo Gregório 140695 53|10 Julian Ulbricht 160699 60|11 Masca 150500 55|13 Terrence Boyd 160291 61|19 Jascha Brandt 200303 54|20 Kushtrim Asallari 230403 53|23 Leroy Mickels 250695 51|29 Nolan Muteba 031007 47|35 Djayson Mendes 150304 48|36 Kian Ramadani 230607 45|37 Noah Sarenren Bazee 210896 47|0 Cauã 290907 44' },
  'fortuna-dusseldorf': {
    T: '1 Lasse Rieß 270701 64|22 Louis Lord 221003 61|41 Milán Czakó 010406 60',
    A: '2 Steven van der Sloot 060702 62|3 Dominique Heintz 150893 64|4 Lukas Bornschein 030605 60|7 Erik Wekesser 030797 61|15 Tim Oberdorf 160896 66|20 Felix Meiser 160107 54|25 Matthias Zimmermann 160692 64|28 Sascha Risch 130400 58|39 Kaden Amaniampong 260504 55|43 Noah Egouli 050406 52|44 Elias Egouli 060802 56',
    M: '5 Yassine Bouchama 280597 63|6 Andreas Müller 200700 63|8 Jorrit Hendrix 060295 63|10 Philipp Förster 040295 64|14 Jomaine Consbruch 260102 61|16 Marcel Benger 020798 58|18 Miguel Gonçalves 180804 59|29 Kilian Sauck 270307 56|34 Anas Slimani 200707 53|40 Hamza Anhari 300104 57|42 Giovanni Nkowa 240905 54',
    S: '9 Eric Hottmann 080200 64|11 Lukas Eixler 031103 60|23 Filimon Gerezgiher 040700 57|24 Fabian Schleusener 241091 65|27 Jordi Paulina 230904 60' },
  'preussen-munster': {
    T: '1 Morten Behrens 010497 63|38 Matthis Harsman 041099 60|40 Paul Ervens 100907 58',
    A: '2 Louis Kolbe 110304 64|3 Tim Dietrich 081102 62|4 Antonio Tikvić 210404 62|5 Lucas Zeller 140300 64|15 Simon Scherder 020493 55|16 Torge Paetow 140895 56|24 Niko Koulis 040599 58|25 Luca Bolay 250702 59|36 Niklas Varelmann 291006 52|0 Philipp Maier 140694 53|0 Romario Rösch 010799 53',
    M: '6 Wesley Adeh 080107 58|10 Marvin Schulz 150195 64|17 Mika Stuhlmacher 021102 63|19 Mikail Demirhan 060606 56|20 Ryan Johansson 150201 63|21 Rico Preißinger 210796 59|27 Jakob Korte 150603 61|28 Montell Ndikom 050205 57|44 Samuel Althaus 100106 54',
    S: '8 Joshua Mees 150496 63|11 Oscar Vilhelmsson 021003 63|14 Charalambos Makridis 050796 56|23 Malik Batmaz 170300 59|29 Leon Tasov 131104 58|30 Marvin Schulz 110404 56|33 Felix Higl 080197 55' },
  'vfb-stuttgart-ii': {
    T: '1 Jerik von der Felsen 221004 60|22 Julian Bock 290504 57|28 Dominik Draband 070396 54',
    A: '6 Alexander Groiß 010798 62|13 Tim Köhler 020505 60|17 Antonijo Janjić 030207 56|29 Dominik Nothnagel 281294 61|32 Tom Santos 200207 53|35 Michael Glück 130603 59|40 Peter Reinhardt 230105 56',
    M: '10 Nicolás Sessa 230396 60|18 Julian Lüers 250106 60|31 Veit Stange 080204 58|0 Joyeux Masanka Bungi 240107 58',
    S: '7 Lauri Penna 020706 57|9 Tim van der Leij 060306 60|11 Oliver Rölke 060105 60|30 Jordan Majchrzak 081004 55|37 David Preu 261004 53|38 Eliot Bujupi 030706 51|0 Jonathan Akaegbobi 250406 51' },
  'sc-verl': {
    T: '1 Timo Schlieck 020306 60|12 Julian Fuest 220205 56|32 Fabian Pekruhl 140299 54',
    A: '2 Raphael Araoye 211104 61|5 Nick Seidel 110105 54|14 Paul Lehmann 220704 59|19 Niko Kijewski 280396 56|27 Felix Vogler 120403 60|34 Janne Berner 060405 53|46 Tim Hoffmann 260205 58|0 Noah König 170503 53',
    M: '6 Joshua Eze 200303 61|7 Amin Farouk 220703 59|8 Dennis Waidner 080201 60|10 Bilal Yalçınkaya 300306 53|11 Moritz Kaube 220101 61|18 Fabian Wessig 270403 55|26 António Fóti 031103 56|29 Emmanuel Bamba 291007 49|30 Almin Mešanović 170104 53|35 Henry Obermeyer 170406 50',
    S: '9 Alem Japaur 230404 57|17 Yari Otto 270599 60|20 André Leipold 121101 52|21 Mika Clausen 100602 53|25 Tim Heike 250200 54|48 Tanay Coşar 230207 49|0 Dominik Martinovic 250397 60|0 Kasim Rabihic 240293 51' },
  'sv-meppen': {
    T: '1 Noah Oberbeck 091202 59|30 Timo Schmitz 040107 54|44 Julius Pünt 010404 55',
    A: '2 Dominique Domröse 120202 59|3 Tobias Mißner 170200 58|5 Jonas Fedl 050299 59|19 Luis Sprekelmeyer 150402 57|20 Nikell Touglo 201101 54|28 Jonas Goldenstein 091206 51|33 Stefan Rankić 130101 52|39 Florian Bähr 180203 53|0 Moritz Heyer 040495 55',
    M: '4 Jona Borsum 190305 58|6 Ersin Zehir 150198 59|8 Erik Zenga 180193 54|10 Kasra Ghawilu 110299 60|14 Thorben Deters 200895 54|22 Mika Herrmann 160406 50|23 Niclas Wessels 141104 59|24 Henrik Wittrock 190207 49|31 Luca Prasse 110604 52|36 Philipp Heinle 161007 48|40 Niclas Nadj 241200 52',
    S: '7 Oliver Schmitt 040600 56|9 Cyrill Akono 290200 60|11 Simon Engelmann 220389 59|13 Richard Meier 110204 53|17 Jannic Ehlers 050103 53' },
  'jahn-regensburg': {
    T: '1 Hannes Hermann 230305 62|23 Max Schmitt 180106 55|32 Alexander Weidinger 180697 56',
    A: '4 Felix Strauß 260301 61|6 Benedikt Saller 220992 62|7 Oscar Schönfelder 050201 60|13 Erik Majetschak 010300 55|14 Robin Ziegele 130397 52|22 Sebastian Stolze 290195 53|25 Nicolas Oliveira 060204 56|26 Benedikt Bauer 170803 55|37 Leopold Wurm 210306 48|44 Malte Karbstein 300198 52|0 Lukas Mühl 270197 60|0 Léon Bell Bell 060996 49',
    M: '8 David Philipp 100400 61|10 Nassim Boujellab 200699 61|21 Zétény Jánó 130305 60|29 Adrian Fein 180399 61|31 Leo Mätzler 170402 55|35 Sascha Hingerl 150599 56|40 Jakob Seibold 020206 54',
    S: '9 Florian Dietz 030898 62|11 Marco Wörner 250904 60|19 Davis Asante 150403 53|20 John Posselt 311203 55|27 Lucas Hermes 230300 55|34 Patrick Hobsch 101094 57' },
  'grossaspach': {
    T: '1 Maximilian Reule 010294 59|24 Robin Dittrich 120307 53|33 Tim Schulz 150806 51',
    A: '5 Volkan Celiktas 201095 55|8 Elias Rahn 160702 58|15 Antonis Aidonis 220501 53|19 Marius Uhl 070400 51|20 Leon Maier 270499 50|22 Benedikt Landwehr 090301 56|25 Arbnor Nuraj 200200 57|36 Mark Gashi 040206 48',
    M: '4 Franz Bleicher 180307 48|6 Christian Mistl 190901 58|10 Lukas Stoppel 030605 53|16 Marius Kunde 150295 58|18 Niklas Pollex 160497 52|21 Luca Molinari 291002 56|27 Loris Maier 270499 55|28 Noah Lorch 091205 50|29 Brooklyn Schwarz 130605 50',
    S: '7 Deli Hajdini 021006 51|9 Marlon Faß 160506 50|11 Tim Rossmann 111103 57|13 Nikos Zografakis 070799 53|17 Lorenz Ender 060101 51|23 Fabian Eisele 100395 48|37 Leon Schürer 250607 47|0 Levin Öztunali 150396 58' },
  'wurzburger-kickers': {
    T: '1 Johann Hipper 300998 59|33 Marko Rajkovačić 091299 54',
    A: '3 David Abrangao 080804 59|4 Nathan De Medina 081097 58|5 Leo Eberle 140805 52|16 Louis Breunig 141103 54|17 Liam Omore 200303 57|21 Luke Hemmerich 090298 57|22 Daniel Hägele 230289 51|28 Ebrahim Farahnak 190198 53|34 Burak Karakaya 110705 49',
    M: '6 Namrud Embaye 090102 58|8 David Kinsombi 121295 59|10 Eroll Zejnullahu 191094 59|13 Philipp Ochs 170497 54|25 Dominik Meisel 290699 57|27 Xaver Kiefersauer 011005 51|31 Tim Kraus 310300 54|36 Batuhan Gögce 151204 50|37 Ivan Franjić 080997 50|0 Noah Mikrut 230507 48',
    S: '7 Eliot Muteba 200603 54|9 Jermain Nischalke 260303 59|15 Tiago de Moura Moraes 130707 49|18 Franck Evina 050700 51|19 Thomas Kastanaras 090103 58|29 Dion Berisha 090503 52|30 Tarsis Bonga 100197 51' },
  'fortuna-koln': {
    T: '1 Lennart Winkler 051003 54|25 Ben Zich 160203 52|33 Lennart Stollenwerk 070106 51|0 Max Schreiber 060303 59',
    A: '2 Kevin Krumme 100304 58|3 Maximilian Fischer 220402 58|4 Vleron Statovci 130703 56|5 Seymour Fünger 180502 57|13 Jasper Löffelsend 100997 54|15 David Al-Azzawe 050692 51|17 Florian Heister 020397 52|22 Robin Afamefuna 020397 54|31 Neo Telle 240405 49',
    M: '6 Tom Geerkens 071000 59|7 Nico Thier 100998 59|8 Luca Majetic 150503 56|11 Georg Strauch 300301 57|16 Jonas Michelbrink 230601 53|20 Adrian Stanilewicz 220200 54|21 Suheyel Najar 131095 52|23 David Savić 080605 51|38 Bennit Bröger 010706 48|0 Cedric Harenbrock 190498 48',
    S: '9 Enzo Wirtz 051295 53|10 Rafael García 270993 51|18 Hamadi Al Ghaddioui 220990 60|19 Timo Bornemann 011200 52|27 Kevin Brechmann 220702 53|30 Romeo Aigbekaen 220604 50|0 Jannik Mause 110798 57|0 Luke Eismann 260306 48' },
  'tsv-havelse': {
    T: '1 Tom Opitz 131103 57|13 Omer Hanin 140598 50|25 Fynn Wolter 060806 50|29 Norman Quindt 021196 51|0 Jannis Krug 270407 49',
    A: '3 Max Lamby 070203 57|4 Semi Belkahia 221298 55|15 Dennis Duah 260803 50|19 Eric Voufack 250901 54|21 Irichad Behrens 280404 56|22 Leon Sommer-Deiss 100301 50|24 Yannick Mausehund 020306 46|27 Donald Nduka 220303 52|30 Timo Friedrich 160198 49',
    M: '5 Niklas Tauer 170201 56|6 Leonardo Posadas 010105 55|7 Marc Richter 251101 57|8 Johann Berger 230799 56|31 Jannik Oltrogge 240595 50|32 Anton Hanke 090707 46|33 Jesse Tugbenyo 070801 53|35 Joel Ampem 080307 44|36 Temilola Awoyale 230705 48|0 Eryk Grzywacz 240306 47|0 Yusuf Wardak 061205 49',
    S: '9 Lorenzo Paldino 250999 56|10 Kevin Schumacher 241297 51|11 Kwasi Wriedt 100794 57|16 Torben Engelking 280696 50|17 Finn Kiszka 171200 48|20 Alexander Guiddir 121206 46|23 Robin Müller 160600 50|28 Robin Velasco 240602 48|38 Leon Švitek 010907 46' },
};
