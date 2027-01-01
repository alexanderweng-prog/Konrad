'use strict';
// Kader 2. Bundesliga 2026/27 für den Liga-Manager. Quelle: sportschau.de, Stand 1. Januar 2027. Spieler ab Jahrgang 2008 fehlen bewusst, weil sie noch minderjährig sein können.
// Format je Position: "Nummer Name TTMMJJ Stärke|…" (Nummer 0 = noch keine); die Stärken sind ausgedacht.
const KADER_BL2 = {
  'hertha-bsc': {
    T: '13 Konstantin Heide 270106 67|35 Marius Gersbeck 200695 71|43 Tim Goller 260105 66',
    A: '2 Julian Eitschberger 050304 69|22 Mads Pedersen 010996 64|27 Niklas Kolbe 271296 66|31 Márton Dárdai 120202 70|42 Deyovaisio Zeefuik 110398 70|44 Linus Gechter 270204 69',
    M: '8 Kevin Sessa 060700 71|21 Boris Mamuzah Lum 021007 66|30 Paul Seguin 290395 70|33 Soufian Gouram 010506 68|36 Kian Todorović 180407 63|41 Pascal Klemens 230205 68|47 Selim Telib 140306 64',
    S: '7 Josip Brekalo 230698 70|9 Gustaf Nilsson 230597 70|17 Sebastian Grønning 030297 65|18 Luca Schuler 220399 66|19 Oluwaseun Adewumi 230205 61|20 Farid Alfa-Ruprecht 280306 61|23 Jón Dagur Þorsteinsson 261198 64|28 Jelani Ndi 040807 59|0 Gustav Christensen 070904 60' },
  '1-fc-magdeburg': {
    T: '1 Dominik Reimann 180697 68|30 Noah Kruth 240603 64|40 Robert Kampa 130205 62',
    A: '3 Anselmo García MacNulty 190203 64|4 Eldin Džogović 080603 67|5 Tobias Müller 080794 61|6 Paul Jaeckel 220798 67|7 Herbert Bockhorn 310195 62|8 Emmanuel Iyoha 111097 68|15 Daniel Heber 040794 70|19 Lubambo Musonda 010395 59|28 Pierre Nadjombe 100503 62|34 Tarek Chahed 230696 57',
    M: '10 Moritz Kwarteng 280498 70|11 Felipe Chávez 100407 63|14 Tony Reitz 050704 68|21 Falko Michel 140101 67|26 Torben Müsel 250799 69|33 Leon Mergner 210706 62|38 Luka Hyryläinen 250804 64',
    S: '9 Roko Šimić 100903 64|17 Alexander Nollenberger 040697 62|18 Chung-hyun Lee 120907 58|20 Kevin Manthey 290507 59|22 Mateusz Żukowski 231101 68|23 Barış Atik 090195 68|27 Do-young Yoon 281006 60|29 Richmond Tachie 210499 62|35 Magnus Baars 121006 58' },
  'vfl-wolfsburg': {
    T: '12 Pavao Pervan 131187 66|29 Timon Wellenreuther 031295 72',
    A: '2 Kilian Fischer 121000 72|6 Hauke Wahl 150494 66|13 Rogério 130198 67|18 Jonas Adjetey 131203 69|21 Joakim Mæhle 200597 72|22 Mathys Angély 210407 63|25 Aaron Zehnter 311004 69|26 Saël Kumbedi 260305 64|33 Cleiton 250403 65',
    M: '5 Vinicius Souza 170699 71|8 Bence Dárdai 240106 70|14 Pharell Hensel 080607 62|20 Muhammed Damar 090404 67|27 Maximilian Arnold 270594 71|31 Yannick Gerhardt 130394 64|32 Mattias Svanberg 050199 69|36 Aster Vranckx 041002 65|37 Elvis Rexhbeçaj 011197 66',
    S: '7 Kento Shiogai 260305 64|10 Fraser Hornby 130999 67|11 Fabian Reese 291197 72|17 Alexander Bernhardsson 080998 64|19 Robert Glatzel 080194 71|23 Alessio Besio 180304 66|43 Trevor Benedict 040407 62' },
  '1-fc-nurnberg': {
    T: '1 Jan Reichert 280601 69|13 Robin Lisewski 130206 61|26 Christian Mathenia 310392 65|46 Nicolas Ortegel 070104 63',
    A: '4 Alexios Kalogeropoulos 260704 68|5 Styopa Mkrtchyan 170203 69|14 Andrea Ceresoli 250303 64|15 Mikayil Faye 140704 66|20 Fynn Otto 080302 62|21 Giannis Masouras 240896 66|36 Kristian Mandić 021007 58|41 Eric Porstner 090507 59|43 Tobias Heß 130606 60|44 Khalid Abu El Haija 131105 61',
    M: '6 Adam Markhiev 170302 67|8 Javier Fernández 281106 66|10 Julian Justvan 020498 69|18 Rafael Lubach 110105 64|22 Finn Becker 080600 67|32 Tim Janisch 120805 62|38 Winners Osawe 291106 62',
    S: '7 Rayan Ghrieb 210499 67|9 Sigurd Haugen 170797 63|11 William Bøving 010303 64|19 Piet Scobel 220405 61|23 Mohamed Alì Zoma 151203 69|28 Can Moustfa 191104 61|39 Adriano Grimaldi 050491 59' },
  '1-fc-kaiserslautern': {
    T: '1 Julian Krahl 220100 70|28 Fabian Heck 210405 62|34 Yannick Onohiol 210804 63|40 Enis Kamga 080707 61',
    A: '2 Simon Asta 250101 70|3 Alex Murphy 250604 69|4 Maxwell Gyamfi 180100 66|14 Jacob Rasmussen 280597 64|22 Mika Haas 110805 62|25 Ivan Knežević 090307 60|26 Paul Joly 070600 63|33 Jan Elvedi 300996 67|45 Kelven Frees 030205 59',
    M: '6 Fabian Kunze 140698 67|7 Marlon Ritter 151094 69|8 Semih Şahin 221299 67|15 Naatan Skyttä 070502 69|21 Mário Sauer 150504 64|37 Leon Robinson 110701 62|41 David Schramm 280606 60|42 Erik Müller 110606 62|43 Owen Gibs 211106 61',
    S: '9 Ivan Prtajin 140596 68|11 Ibrahim Kanaté 231006 62|17 Erencan Yardımcı 040202 65|20 Mërgim Berisha 110598 68|39 Thierry Fidjeu-Tazemeta 270707 60|45 Miloš Luković 181105 61|46 Kian Scheer 300607 60' },
  'vfl-bochum': {
    T: '1 Timo Horn 120593 68|16 Tino Casali 141195 64|38 Hugo Rölleke 060505 62',
    A: '2 Sean Klaiber 310794 67|3 Philipp Strompf 230498 67|4 Yiğit Karademir 100404 69|5 Karol Mets 160593 61|13 Oliver Olsen 130800 62|15 Michael Steinwender 040500 65|31 Leon Sawas 110707 61|32 Maximilian Wittek 210895 69',
    M: '6 Enis Çokaj 230299 67|8 Jean Manuel Mbom 240200 69|10 Berkan Taz 191298 66|23 Koji Miyoshi 260397 69|24 Mats Pannewig 281004 63|28 Charlie Patiño 171003 62|34 Tom Meyer 221207 61|40 Aurel Wagbe 040204 62',
    S: '7 Christian Rasmussen 190103 69|14 Jarne Steuckers 040202 63|17 Gerrit Holtmann 250395 69|19 Daniel Hanslik 061096 61|27 Babis Drakas 040203 60|29 Mansour Ouro-Tagba 171204 60|33 Philipp Hofmann 300393 64|37 Alessandro Crimaldi 280907 58' },
  'dynamo-dresden': {
    T: '1 Tim Schreiber 240402 69|22 Lennart Grill 250199 63|37 Daniel Mesenhöler 240795 60|40 Elias Bethke 210303 62',
    A: '4 Kenneth Schmidt 030602 67|14 Brooklyn Ezeh 230601 62|17 Ahmet Muhamedbegović 301098 65|19 Alexander Rossipal 060696 67|23 Lars Bünning 270298 67|29 Lukas Boeder 180497 63|34 Till Neininger 030407 57|39 Thomas Keller 050899 62|42 Friedrich Müller 140206 58|44 Simon Straudi 270199 60',
    M: '6 Nicolai Rapp 131296 66|8 Luca Herrmann 200299 68|16 Nils Fröling 200400 61|18 Robert Wagner 140703 63|21 Tobias Raschl 210200 66|24 Patrice Čović 250607 60|27 Niklas Hauptmann 270696 68|32 Jonas Sterner 130502 60|0 Aaron Riedel 030706 58',
    S: '7 Kennedy Okpala 171204 62|9 Vincent Vermeij 090894 64|10 Jakob Lemmer 260400 68|11 Kaan İnanoğlu 160805 59|20 Ben Bobzien 290403 60|33 Christoph Daferner 120198 66' },
  '1-fc-heidenheim': {
    T: '1 Frank Feller 070104 71|33 Thomas Dähne 040194 64|34 Paul Tschernuth 200102 65',
    A: '2 Marnon Busch 081294 64|4 Tim Siersleben 090300 72|6 Patrick Mainka 061194 69|19 Jonas Föhrenbach 260196 69|22 Oualid Mhamdi 200503 63|23 Leart Paçarada 081094 69|27 Michael Heule 270401 67|28 Adam Kölle 280406 62|0 Filip Milojević 090205 62',
    M: '3 Jan Schöppner 120699 71|16 Julian Niehues 170401 69|20 Luca Kerber 100302 69|24 Marcel Costly 201195 69|41 Marko Zrilić 241007 66',
    S: '8 Paul Hennrich 060305 62|10 Christian Conteh 270899 65|11 Budu Zivzivadze 100394 71|14 Maximilian Breunig 140800 64|17 Mathias Honsak 201296 72|18 Alessandro Vogt 030205 60|29 Mikkel Kaufmann 030101 64|31 Sirlord Conteh 090796 62|38 Yannik Wagner 090507 58' },
  'hannover-96': {
    T: '1 Pascal Loretz 010603 70|30 Leo Weinkauf 070796 65|40 Jonas Schwanke 240906 63',
    A: '3 Boris Tomiak 110998 68|4 Jean Hugonet 241199 68|5 Virgil Ghiţă 040698 70|16 Karl Steinmann 131205 62|20 Ime Okon 200204 64|23 Stefán Teitur Þórðarson 161098 65|27 Hayate Matsuda 021003 68|33 Maurice Neubauer 290496 63|42 Manuel Braun 100305 61',
    M: '8 Waniss Taïbi 070302 69|10 Marcel Hartel 190196 69|13 Franz Roggow 140702 69|17 Bastian Allgeier 180202 65|21 Mwisho Mhango 150907 60|22 Noah Engelbreth 120605 63|25 Lars Gindorf 130801 68|32 Asuma Ikari 270705 62|37 Alexander Vogel 130106 62',
    S: '7 Mustapha Bundu 280297 70|9 Benjamin Källman 170698 68|11 Benedikt Pichler 200797 65|14 Husseyn Chakroun 101104 62|26 Tom Hobrecht 271106 61|28 Taycan Etcibasi 210507 59|29 Kolja Oudenne 111101 63|34 Denis Husser 190907 56|44 Emir Sahiti 291198 60|49 Merlin Sinanović 211105 58' },
  'arminia-bielefeld': {
    T: '1 Jonas Kersken 010900 67|18 Leo Oppermann 280801 62|47 Philip Hildesheim 090205 61',
    A: '2 Felix Hagmann 290104 65|3 Joel Felix 130198 67|5 Maximilian Bauer 090200 66|7 Henri Koudossou 030999 65|17 Arne Sicker 170497 60|19 Maximilian Großer 230701 60|23 Leon Schneider 190600 58|29 Tim Handwerker 190598 62|45 Tim Bärenwaldt 120707 56',
    M: '6 Marvin Mehlem 110997 67|8 Sam Schreck 290199 66|13 Lukas Kunze 140698 62|21 Stefano Russo 290600 64|31 Leon Jensen 190597 62|38 Marius Wörl 050404 66',
    S: '9 David Min 230699 65|10 Jannik Rochelt 270998 62|11 Joel Grodowski 301197 67|14 Monju Momuluh 180202 61|27 Benjamin Boakye 070305 57|30 Isaiah Young 300398 58|0 Vincent Ocansey 100900 60' },
  'fc-st-pauli': {
    T: '1 Ben Voll 091200 72|30 Simon Spari 160602 66|33 Dimitar Mitov 220197 64',
    A: '2 Rony Jansson 100104 69|4 David Nemeth 180301 69|6 Marcus Mathisen 270296 67|8 Eric Smith 080197 72|11 Arkadiusz Pyrka 200902 69|15 Tomoya Ando 100199 64|21 Lars Ritzka 070598 65|23 Louis Oppie 170502 61|25 Adam Dźwigała 250995 60|41 Jannik Westphal 240704 61',
    M: '5 Gísli Þórðarson 120904 69|10 Branimir Hrgota 120193 70|14 Erik Ahlstrand 141001 65|16 Joel Chima Fujita 160202 70|20 Mathias Rasmussen 251197 63|22 Samuel Klein 150304 64|24 Connor Metcalfe 051199 70|40 Hugo Weber 061205 62|42 Marwin Schmitz 070107 61|44 Nick Schmidt 120907 62',
    S: '7 Youssoupha Niang 250306 60|9 Abdoulie Ceesay 050104 71|17 Scott Banks 260901 65|18 Taichi Hara 050599 62|19 Martijn Kaars 050399 71|26 Ricky-Jade Jones 081102 66|28 Mathias Pereira Lage 301196 63|47 Haron Sabah 110804 60' },
  'darmstadt-98': {
    T: '1 Marcel Schuhen 130193 68|24 Benedikt Börner 100406 63|30 Alexander Brunst 070795 61',
    A: '3 Florian Kleinhansl 110800 67|4 Grayson Dettoni 290605 58|6 Patric Pfeiffer 200899 67|14 Meldin Drešković 260398 66|18 Raoul Petretta 240397 60|20 Aleksandar Vukotić 220795 68|25 William Mikelbrencis 250204 61|26 Matthias Bader 170697 59|28 Christopher Lannert 080698 63|45 Max Pfister 030407 56|49 Yannik Lührs 090903 57',
    M: '5 Marco Richter 241197 68|8 Luca Marseiler 180297 67|10 Nicolas Verkooijen 051206 56|15 Fabian Nürnberger 280799 60|16 Hiroki Akiyama 091200 62|17 Kai Klefisch 031299 68|21 Merveille Papela 180101 66|22 Lars Kehl 080402 60|23 Carlo Sickinger 290797 63|41 Lance Duijvestijn 150199 57|0 Tom Steineck 010307 55',
    S: '7 Noah Weißhaupt 200901 67|9 Ho-jae Lee 141000 62|11 Ibrahim El Kadiri 230102 61|19 Fynn Lakenmacher 100500 69|36 Milan Smit 130203 62|44 Yosuke Furukawa 160703 59' },
  'eintracht-braunschweig': {
    T: '1 Ron-Thorben Hoffmann 040499 67|32 Benjamin Uphoff 080893 60|33 Nick Bodon 310507 58|35 Leon Herdes 070307 59',
    A: '3 Noah Katterbach 130401 64|4 Andi Hoti 020303 66|5 Frederik Jäkel 070301 65|21 Kevin Ehlers 230101 60|22 Fabio Di Michele Sanchez 140303 60|23 Isidoros Koutsidis 231204 57|26 Tristan Wagner 060705 56|29 Lukas Frenkert 190700 64|43 Damjan Kovacevic 280804 59|44 Jakob Benstead 041106 54',
    M: '6 Florian Flick 010500 65|8 Mehmet Aydın 090202 64|10 Samuele Di Benedetto 160705 60|15 Max Marie 021004 64|20 Lino Tempelmann 020299 65|30 Robin Heußer 230598 59|37 Sidney Raebiger 170405 58',
    S: '7 Yann Sturm 210305 60|9 Maximilian Entrup 250797 65|17 Aaron Opoku 280399 58|19 Junior Zé 220306 58|24 Sidi Sané 210403 64|27 Jan Urbich 230604 61|45 Marvin Awuah 050305 55' },
  'holstein-kiel': {
    T: '1 Timon Weiner 180199 69|31 Marcel Engelhardt 050493 62|41 Lio Rothenhagen 310806 62',
    A: '2 Frederik Roslyng 251205 60|3 Niko Takahashi 170805 60|4 Sebastian Schonlau 050894 66|5 Noah Madsen 170901 66|13 Ivan Nekić 241200 62|23 Lasse Rosenboom 190102 65|26 David Zec 050100 61|32 Hiroki Sekine 110802 59|40 Leon Parduzi 101206 56|46 Caspar Medlin 130307 57|47 John Tolkin 310702 68',
    M: '7 Steven Skrzybski 181192 67|8 Guillermo Balzi 230701 65|10 Jonas Therkelsen 050503 69|14 Tayar Tasdelen 100306 62|15 Kasper Davidsen 250105 58|24 Taisei Abe 070604 62|27 Ikem Ugoh 110705 60|28 Jonas Meffert 040994 66|48 Hamza Muqaj 031005 59',
    S: '9 Giorgi Kvilitaia 011093 67|11 Gyan de Regt 180803 63|16 Andu Kelati 130802 61|17 Faride Alidou 180701 60|19 Phil Harres 250302 67|20 Adrián Kaprálik 100602 61|22 Moritz Reimers 130207 58' },
  'energie-cottbus': {
    T: '1 Marcel Lotka 250501 65|29 Kevin Kratzsch 090702 60|30 Max Böhnke 160803 59|40 Malte Wilke 250607 58',
    A: '2 King Manu 231103 64|3 Henry Rorig 030300 64|4 Tim Campulka 280499 63|16 Ryan Malone 110892 60|21 Luca Erlein 050707 57|23 Fousseny Doumbia 230205 57|24 Anderson Lucoqui 060797 63|42 Jannis Zaydan 070507 53|47 Joey Taubeneck 120407 56|0 Leon Guwara 280696 58',
    M: '5 Dominik Pelivan 080696 62|6 Jonas Hofmann 070297 65|8 Lukas Michelbrink 150405 58|10 Tolcay Ciğerci 240195 64|17 Julian Guttau 291099 60|19 Giannis Boziaris 100403 59|20 Axel Borgmann 080794 57|32 Leonardo Bittencourt 191293 63',
    S: '7 Christian Kinsombi 240899 59|9 Lucas Copado 100104 64|11 Moritz Hannemann 090498 61|13 Dmytro Bohdanov 060307 55|18 Erik Engelhardt 180498 64|31 Justin Butler 230301 58' },
  'vfl-osnabruck': {
    T: '1 Niklas Sauter 060403 65|32 Jonas Krumrey 251103 60|36 Luca Böggemann 110304 60',
    A: '4 Joel Abu Hanna 220198 65|20 Theo Janotta 180903 60|24 Jannik Müller 180194 58|25 Niklas Wiemann 230299 63|27 Robin Fabinski 260803 59|28 Konrad Faber 041197 63|31 Patrick Kammerbauer 110297 56|38 Elias Bakatukanda 130404 55|42 Jonathan Gómez 010903 65',
    M: '5 Jonathan Wensing 050404 62|6 Bryan Henning 160395 58|7 Daniel Kyereh 080396 65|8 Leonhard Münst 220102 63|10 Ismail Badjie 171005 54|15 Bjarke Jacobsen 210893 64|18 Leon Flach 280201 57|19 Leon Opitz 110405 53|21 Adrian Beck 090697 55|23 Tony Lesueur 190800 60|26 Fridolin Wagner 230997 59',
    S: '11 Robin Meißner 081099 66|17 Luca Raimund 090405 59|22 Bernd Riesselmann 050705 64' },
  'greuther-furth': {
    T: '1 Florian Hellstern 181007 65|39 Christian Ortag 140195 61|43 Silas Prüfrock 250105 59',
    A: '2 Lukas Reich 241006 61|4 Elias Benkara 290407 58|5 Maxim Dal 260106 60|20 Loris Giandomenico 280905 56|22 Jannis Heuer 290799 65|23 Jannik Dehm 020596 65|27 Luca Itter 050199 63|29 Krisztián Keresztes 040100 65|34 Hendry Blank 210804 58|38 Raul Mariţa 270906 54|48 Jakob Krautkrämer 150405 56',
    M: '6 Sacha Bansé 160301 64|8 Shinta Appelkamp 011100 65|10 Ole Pohlmann 050401 63|13 Paul Will 010399 65|21 Mika Wallentowitz 281207 53|28 Doni Arifi 110402 60|30 Felix Klaus 130992 61|35 Jakob Engel 300306 55|36 Philipp Müller 180104 59|37 Faton Ademi 190506 53|44 Mehmet Avlayici 160606 54|45 Olgherto Balliu 050506 57|0 Omar Megeed 190805 50',
    S: '7 Dennis Srbeny 050594 66|9 Jordan Siebatcheu 260496 65|16 Aaron Keller 150504 61|19 Benjamin Zank 140804 60|42 Omar Sillah 250703 58' },
  'karlsruher-sc': {
    T: '1 Hans Christian Bernat 131100 68|18 Ferdinand Gebert 050406 62|30 Robin Himmelmann 050289 61',
    A: '2 Sebastian Jung 220690 62|3 Deniz Ofli 290307 58|4 Héliton 131195 65|15 Paul Scholl 230706 60|22 Christoph Kobald 180897 67|24 Sandro Tremoulet 181199 65|28 Marcel Franke 050493 66|33 Viktor Bergh 260799 59|36 Rafael Pinto Pedrosa 300907 58',
    M: '6 Santeri Väänänen 010102 62|7 Kevin Wiethaup 060805 59|8 Hyeok-kyu Kwon 130301 65|10 Marvin Wanitzek 070593 67|11 Noel Eichinger 020801 65|19 Louey Ben Farhat 190706 59|23 Tim Civeja 040102 61|25 Lilian Egloff 200802 67|26 Danyal Zor 050607 58',
    S: '9 Moritz Broschinski 230900 66|13 Shio Fukuda 080404 66|37 Jason Ponente-Ramirez 020207 62' },
};
