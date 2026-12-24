'use strict';
// Spielerprofile, Quelle: datencenter.dfb.de, Stand 24.12.2026
// Schlüssel ist das Geburtsdatum, bei unbekanntem Datum der Name.
// Geburtsdatum;Nation (D = Deutschland);Bundesliga 25/26: Spiele,Tore;Bundesliga gesamt: Spiele,Tore,Gelb;Länderspiele für Deutschland: Spiele,Tore;Titel;Vereine in Deutschland von-bis
// Titel: W Weltmeister, C Champions League, E Europa League, M Deutscher Meister, P DFB-Pokal, Z Meister 2. Liga, U U21-Europameister, K Torschützenkönig, jeweils mit Anzahl
profile({
vfb: `010196;D;;8,0,0;;;Greuther Fürth 17-22/Ingolstadt 22-25/Energie Cottbus 25
011205;D;;9,0,0;;P1;Paderborn 25/Stuttgart 26
020395;D;;42,0,3;;P1;Hallescher FC 15-17/Nürnberg 17-19/Stuttgart 19
030302;Schweiz;6,0;34,2,0;;P1;Stuttgart 23/Heidenheim 26
030699;Frankreich;3,0;110,5,12;;P2;Dortmund 17-22/Stuttgart 22
030907;Österreich;;4,0,0;;;Stuttgart 26
040401;D;34,2;155,7,14;9,0;P1;Hoffenheim 21-23/Stuttgart 23
060302;Belgien;8,0;17,0,1;;P1;Stuttgart 24
060306;Niederlande;;;;;
090195;D;33,7;164,25,32;;;Hoffenheim 13-15/Karlsruher SC 15-17/Union Berlin 17-22/Hoffenheim 22/Stuttgart 26
090198;D;33,7;173,27,11;10,0;P1Z1;Köln 17-19/Paderborn 20-21/Stuttgart 21
090206;D;;;;;
100504;Marokko;25,4;39,7,6;;;Stuttgart 25
100706;D;;1,0,0;;P1;Stuttgart 24-25/Elversberg 25
111200;D;27,1;102,8,10;3,0;U1P1;Hamburger SV 18-22/Stuttgart 22
120298;D;27,0;126,4,26;;P1;Köln 22-24/Stuttgart 24
131096;D;28,0;174,2,46;;P1;Holstein Kiel 17-19/Stuttgart 19
150205;D;30,8;48,9,2;;;Wolfsburg 22/Fortuna Düsseldorf 24-25/Stuttgart 26
160602;Portugal;27,5;133,19,19;;;Stuttgart 22-23/Wolfsburg 23-25/Stuttgart 25
161205;Slowakei;;7,0,1;;;Stuttgart 26
170706;D;23,0;47,0,6;1,0;P1;Nürnberg 24-25/Stuttgart 25
180397;D;32,7;251,15,37;18,1;P1;Hertha BSC 15-23/Stuttgart 23
180701;Niederlande;31,0;67,0,7;;P1;Stuttgart 24
190796;D;29,20;99,48,14;13,9;P1;Havelse 15-17/Meppen 18-20/Stuttgart 23
200499;D;;;;P2;Dynamo Dresden 22-24
220200;Dänemark;28,4;54,4,5;;P1Z1;Köln 17-19/Hansa Rostock 19-20/Sandhausen 20-21/Stuttgart 19
220600;Frankreich;24,0;28,0,3;;;Stuttgart 25
250398;Bosnien und Herzegowina;25,13;197,63,34;;P1;Freiburg 20-22/Augsburg 22-24/Stuttgart 24
260201;D;32,7;156,20,15;6,1;P1;Greuther Fürth 19-22/Union Berlin 22-23/Stuttgart 23
271104;D;;15,1,0;;P1;Köln 23-24/Stuttgart 24-25
301106;Serbien;3,0;3,0,0;;;Stuttgart 25`,
lev: `020299;Burkina Faso;29,5;200,8,30;;M1P1;Leverkusen 20
020591;D;11,0;58,0,1;;P1;Dynamo Dresden 15-16/Hansa Rostock 17-18/RB Leipzig 22-24/Leverkusen 25
050799;England;17,1;75,8,5;;M1P1;Leverkusen 23
061003;D;2,0;52,0,2;;;Bochum 22-25/Leverkusen 26
070799;Frankreich;;136,32,20;;;Leverkusen 19
100807;Frankreich;6,0;6,0,1;;;Leverkusen 25
110400;Frankreich;23,0;30,0,6;;;Leverkusen 25
130693;Niederlande;24,0;118,0,1;;;Alemannia Aachen 12-13/Greuther Fürth 13-16/MSV Duisburg 16-18/Freiburg 18-23/Leverkusen 25
140792;D;23,2;306,55,18;23,4;M1P1;Hoffenheim 09-11/Dortmund 12-15/Mainz 14-15/Mönchengladbach 16-23/Leverkusen 23
160205;Frankreich;10,0;10,0,2;;;Leverkusen 25
170205;Frankreich;22,0;27,0,4;;;Leverkusen 24/Wolfsburg 26
170303;Brasilien;20,1;56,1,6;;M1P1;Leverkusen 23/Werder Bremen 26
190305;Portugal;;14,5,2;;;Leverkusen 26
220994;D;32,2;204,21,42;19,0;M1P1Z1;Dynamo Dresden 15-16/Wehen Wiesbaden 16-18/Heidenheim 18-19/Union Berlin 19-21/Leverkusen 21
231200;Nigeria;11,0;55,22,5;;M1P1;Leverkusen 23-25/Werder Bremen 25/Leverkusen 26
240196;Tschechien;28,16;184,104,15;;M1P1;RB Leipzig 19-20/Leverkusen 20
241105;Algerien;28,3;43,7,5;;;Hertha BSC 23-25/Leverkusen 25
250702;Argentinien;20,0;34,3,6;;;Leverkusen 25
270701;Spanien;;14,1,2;;;Leverkusen 26
280599;Argentinien;;11,1,4;;;Leverkusen 26
280697;Spanien;33,4;75,8,13;;;Leverkusen 24
280793;D;;2,0,0;;M1P1;Leverkusen 12-15/Hallescher FC 15-15/Preußen Münster 15-16/Sandhausen 18-19/Leverkusen 19
290103;England;28,4;42,5,11;;;Leverkusen 25
290807;D;12,1;13,1,0;;;Leverkusen 25
Kennet Eichhorn;D;;;;;Hertha BSC 25`,
scf: `030605;Japan;;13,2,1;;;Freiburg 26
030801;Frankreich;20,0;70,0,3;;;Freiburg 23
031200;D;28,1;74,1,5;5,0;Z1;St. Pauli 23-25/Freiburg 25
040199;D;28,2;84,11,11;;Z1;Dortmund 17-18/Jahn Regensburg 20-22/Heidenheim 22-24/Freiburg 25
060798;D;;36,2,1;;;Karlsruher SC 17-18/Hannover 96 18-22/Paderborn 22-24/Freiburg 24-25/Fortuna Düsseldorf 25
070201;D;31,2;44,4,9;1,0;;Fortuna Düsseldorf 23-24/Mönchengladbach 25/Freiburg 26
070493;Italien;33,7;318,74,13;;Z1;Dynamo Dresden 14-14/Frankfurt 14-15/Freiburg 15/Mönchengladbach 17-18/Hoffenheim 18-19
081296;D;34,3;332,23,45;;;Werder Bremen 14-21/Freiburg 21
100203;D;12,0;43,1,2;;;Freiburg 23
100794;D;33,3;277,45,28;;;Oldenburg 13-14/Sandhausen 16-17/Freiburg 17
101102;D;31,5;52,8,2;4,1;;Hertha BSC 22-25/Freiburg 25
110796;Österreich;20,1;223,13,28;;;Freiburg 17
131197;D;;131,0,0;;;Mainz 13-20/Freiburg 20-21/Stuttgart 21-23/Freiburg 23
160404;D;32,0;46,0,2;;;Werder Bremen 24/Freiburg 26
190194;D;32,3;426,25,37;51,2;W1P1;Freiburg 12-14/Dortmund 14-17/Mönchengladbach 17-22/Freiburg 22
190706;D;;;;;Karlsruher SC 24
200605;Burkina Faso;10,0;21,1,4;;;Freiburg 25
240707;D;1,0;1,0,0;;;Freiburg 26
250205;Türkei;;2,0,0;;;Nürnberg 24/Freiburg 26
251001;Japan;25,4;38,11,4;;;Freiburg 25
280293;D;24,0;371,13,36;8,0;Z1;Freiburg 12
300892;D;23,2;211,12,27;;Z1;Bonner SC 10-10/Köln 12-13/Sandhausen 13-15/Freiburg 15
310303;Kroatien;31,11;61,20,3;;;St. Pauli 20-23/Karlsruher SC 23-24/Eintracht Frankfurt 24/Freiburg 25`,
bvb: `011299;D;28,5;207,17,31;31,2;U1;Freiburg 19-22/Union Berlin 20-21/Dortmund 22
020408;Italien;7,1;9,1,2;;;Dortmund 26
040293;D;;21,0,2;;P1Z1;Würzburger Kickers 17-19/Bochum 19-21/Sandhausen 21-23/Karlsruher SC 23-24/Bochum 24-25
061297;Schweiz;34,0;211,0,5;;;Hoffenheim 14-19/Augsburg 19-19/Stuttgart 19-21/Dortmund 21
080305;Italien;4,0;8,0,0;;;Dortmund 25
090108;Italien;8,1;9,1,3;;;Dortmund 26
101000;D;29,2;129,17,15;15,3;;Wolfsburg 21-23/Dortmund 23
120194;D;9,3;189,22,45;48,2;C1M1P2;Bayern München 12-13/Leverkusen 13-14/Dortmund 20
120202;Schweden;33,2;57,4,1;;;Dortmund 25
120396;Frankreich;33,17;146,86,14;;Z1;Köln 16-19/Stuttgart 22-24/Dortmund 24
120808;Brasilien;;2,0,0;;;Dortmund 26
130491;D;;19,0,0;;;Havelse 12-16/Energie Cottbus 16-17/Jahn Regensburg 19-22/Dortmund 22
160495;Algerien;21,5;172,26,38;;;Mönchengladbach 19-23/Dortmund 23
170107;Frankreich;;14,0,2;;;Dortmund 26
170394;Österreich;26,1;272,40,40;;M2;RB Leipzig 14-21/Bayern München 21-23/Dortmund 23
171002;D;32,9;117,35,7;10,0;;Hoffenheim 20-21/Hannover 96 21-23/Hoffenheim 23-24/Dortmund 24
171108;D;;;;;
171197;Norwegen;31,0;189,9,28;;;Union Berlin 18-23/Dortmund 23
190702;Portugal;28,2;41,6,4;;;Dortmund 25
190901;D;31,0;33,0,2;;E1;Eintracht Frankfurt 21-23/Heidenheim 25
191103;D;;;;;
191107;Griechenland;;10,0,0;;;Dortmund 26
191198;Niederlande;;13,0,2;;;Dortmund 26
200796;D;32,2;267,10,37;17,0;U1Z1;Hannover 96 15-20/Stuttgart 20-24/Dortmund 24
201003;Österreich;28,2;46,3,3;;;Dortmund 25
210307;England;;10,0,1;;;Dortmund 26
230905;England;32,0;46,0,6;;;Dortmund 25
Enzo Duarte;Luxemburg;;;;;
Mathis Albert;USA;1,0;5,0,0;;;Dortmund 25`,
fcb: `020400;Kroatien;26,2;101,6,8;;M6P2;Bayern München 21/Leverkusen 23-24
021100;Kanada;13,1;177,10,9;;C1M7P3;Bayern München 19
030504;D;24,3;76,8,11;19,1;M2P1;Bayern München 23
030888;D;1,0;245,0,13;;C1M9P4;Stuttgart 06-15/Bayern München 15/Hamburger SV 20-21
080295;D;29,2;334,31,37;118,10;C1M10P4;RB Leipzig 13-15/Bayern München 15
080803;D;14,0;30,0,0;2,0;M2P1;Jahn Regensburg 23-23/Greuther Fürth 23-24/Köln 24-25/Bayern München 25
101008;Brasilien;2,0;2,0,0;;;Bayern München 26
110296;D;28,2;345,17,41;55,1;M2P2;Hamburger SV 13-14/Fortuna Düsseldorf 14-15/Leverkusen 15-25/Bayern München 25
120599;Japan;16,1;112,4,9;;M2P1;Stuttgart 21-24/Bayern München 24
121201;Frankreich;32,15;78,34,12;;M2P1;Bayern München 24
130197;Kolumbien;32,15;42,20,5;;M1P1;Bayern München 25
130900;Frankreich;9,0;30,0,3;;M1;Bayern München 24
140795;D;21,8;270,100,6;62,26;U1C1M7P3;Werder Bremen 16-17/Hoffenheim 17-18/Bayern München 18
151196;Südkorea;25,1;86,4,7;;M2P1;Bayern München 23
160603;D;33,4;73,10,5;11,1;;Nürnberg 22-24/Eintracht Frankfurt 24/Bayern München 26
160807;Frankreich;;5,0,0;;;Bayern München 26
220208;D;26,5;39,7,1;5,0;M1P1;Bayern München 25
260203;D;15,3;158,49,9;46,10;C1M6P2;Bayern München 20
270386;D;22,0;550,0,13;128,0;W1U1C2M13P7;Schalke 06-11/Bayern München 11
270597;Österreich;29,3;225,16,48;;M2P3;RB Leipzig 17-23/Bayern München 23
271098;Frankreich;24,1;250,13,47;;M4P1;RB Leipzig 17-21/Bayern München 21
280101;Spanien;;8,2,0;;;Bayern München 26
280605;D;26,3;95,8,7;5,1;M2P1;Hoffenheim 21-25/Bayern München 25
280793;England;31,36;104,102,8;;M2P1K3;Bayern München 23
300107;D;;2,0,0;;;Bayern München 26
311207;Senegal;4,0;7,0,0;;M1P1;Bayern München 26
Bastian Assomo;D;;;;;`,
rbl: `010899;Österreich;33,13;225,51,41;;;Hoffenheim 18-23/RB Leipzig 23
020701;Marokko;;13,0,3;;;RB Leipzig 26
030696;D;5,0;204,12,15;22,0;P2;Bochum 14-14/RB Leipzig 14
031192;D;33,2;275,29,36;;P2;Kaiserslautern 11-15/RB Leipzig 15
040106;Spanien;;1,0,0;;;RB Leipzig 26
040501;Österreich;33,0;94,0,5;;;RB Leipzig 23
050607;Serbien;8,0;15,1,0;;;RB Leipzig 25
080498;D;32,2;258,27,28;9,2;U1;Mainz 14-20/Wolfsburg 20-25/RB Leipzig 25
080806;Frankreich;18,1;40,4,3;;;RB Leipzig 25
090506;D;19,4;23,4,0;1,1;;Schalke 23-24/RB Leipzig 24
100494;D;;28,0,1;;M1P1;Magdeburg 16-17/Paderborn 17-23
100990;Norwegen;;22,0,0;;P1;Ingolstadt 15-18/RB Leipzig 22
140208;D;;;;;
141197;Frankreich;;131,55,10;;P2K1;RB Leipzig 19
160205;Niederlande;24,0;37,2,6;;;RB Leipzig 25
170405;Norwegen;31,4;70,12,2;;;RB Leipzig 24
171202;Frankreich;26,1;90,2,9;;;RB Leipzig 23
220405;Frankreich;;3,0,0;;;RB Leipzig 26
220498;D;30,3;155,9,28;40,1;U1P1;Greuther Fürth 16-21/Hoffenheim 21-22/RB Leipzig 22
221107;D;;1,0,0;;;RB Leipzig 24
230297;D;17,1;203,7,27;19,0;P2;Leverkusen 15-18/RB Leipzig 20
230707;Niederlande;;;;;
240107;Belgien;;;;;
270304;D;13,1;41,2,6;;Z1;Köln 23-25/RB Leipzig 25
290502;D;31,0;105,11,13;;;Mönchengladbach 20/RB Leipzig 26
310504;D;13,3;55,8,8;2,2;;Mainz 22-24/RB Leipzig 26
Samba Konaté;Frankreich;1,0;3,0,0;;;RB Leipzig 25`,
fca: `011206;D;23,1;35,1,12;;;Augsburg 24
051298;Südkorea;;11,0,0;;;Augsburg 26
060698;Frankreich;29,5;67,16,7;;;Augsburg 24
070202;D;;18,0,3;;;Karlsruher SC 20-23/Augsburg 23-25/Kaiserslautern 25-25/Fortuna Düsseldorf 25
070208;D;1,0;6,0,0;;;Augsburg 25
070404;Türkei;;;;;
070701;Frankreich;33,2;44,3,8;;;Augsburg 25
100791;Niederlande;11,0;278,7,69;;;Augsburg 16
101099;Kroatien;;15,0,0;;;Augsburg 24
110406;Sierra Leone;;8,2,1;;;Augsburg 26
111205;D;32,2;43,3,2;;M3;Bayern München 22-25/Heidenheim 25/Augsburg 26
120506;Nigeria;5,0;10,1,0;;;Augsburg 26
140108;D;;1,0,0;;;RB Leipzig 24-25
150200;D;6,0;90,2,9;;P1;Freiburg 20-24/Stuttgart 24-25/Augsburg 26
150502;Frankreich;18,1;58,2,11;;;Augsburg 24
160202;Schweiz;32,6;67,11,8;;P1;Stuttgart 24-25/Augsburg 25
170104;D;28,6;43,9,3;;;Hertha BSC 21-22/Augsburg 25
170108;Österreich;;1,0,0;;;1860 München 23/Augsburg 26
170705;D;28,2;65,7,2;;;Augsburg 23
171107;D;;;;;
180494;Österreich;17,6;300,73,35;;;Hamburger SV 15-17/Augsburg 17-22/Schalke 20-20/Freiburg 22-23/Augsburg 26
190105;D;16,1;31,1,4;1,0;;Hoffenheim 25-25/Heidenheim 26/Augsburg 26
210198;D;34,3;48,6,4;;;Elversberg 19-25/Augsburg 25
220899;D;;11,1,1;;;Rödinghausen 20-21/Lübeck 21-22/Ingolstadt 22-23/Paderborn 23/Augsburg 26
270398;D;34,0;111,0,5;;U1;Mainz 13-23/Augsburg 23
270595;D;29,1;247,16,26;5,0;P2Z1;Dortmund 18-19/Hertha BSC 19-20/Köln 20-21/Dortmund 21-24/Augsburg 24
280405;Portugal;14,2;27,4,3;;;Augsburg 26
280505;D;;;;;Fortuna Düsseldorf 23/Hansa Rostock 25-25
290994;Benin;;16,1,2;;;Augsburg 24`,
sve: `011100;D;;22,3,1;;;Augsburg 21-23/Verl 21-22/Greuther Fürth 23-24/Elversberg 24
030295;Frankreich;;2,0,0;;;Elversberg 24
030504;Frankreich;;16,2,0;;;Hoffenheim 24-25/Elversberg 26
040700;D;;;;;SGV Freiberg 23-24/Elversberg 24-25/Fortuna Düsseldorf 26
060197;D;;6,0,1;;;Holstein Kiel 17-18/Rot-Weiss Essen 19-21/Magdeburg 21-24/Elversberg 25
060594;D;;4,0,0;;;Wehen Wiesbaden 13-17/VfR Aalen 17-19/Preußen Münster 19-20/Elversberg 20
061202;D;;11,4,0;;;Rot-Weiss Essen 20-21/Eintracht Frankfurt 23-24/Greuther Fürth 24/Elversberg 26
110805;D;;14,5,1;;M1;Unterhaching 22-24/SSV Ulm 24-25/Hertha BSC 25/Elversberg 26
130300;Polen;;14,0,1;;;Hamburger SV 23-25/Elversberg 25
140603;D;;14,2,4;;;Ingolstadt 22-25/Elversberg 25
140699;D;;13,0,0;;;Memmingen 18-21/Lok Leipzig 20-24/Kaiserslautern 24/Elversberg 26
180695;D;;8,0,0;;;Bochum 13-19/Hamburger SV 19-22/Nürnberg 22-24/Kaiserslautern 24-25/Elversberg 25
200206;Island;6,0;20,2,1;;;Dortmund 24-25/Hoffenheim 26/Elversberg 26
200896;D;;43,1,4;;P1;Würzburger Kickers 19-20/Darmstadt 21-24/Stuttgart 22-23/Karlsruher SC 24-25/Elversberg 25
201299;D;;14,0,2;;;Astoria Walldorf 19-21/Elversberg 21
210303;D;;19,2,4;;;Augsburg 21-22/Jahn Regensburg 22-23/Wehen Wiesbaden 23-24/Karlsruher SC 24-25/Elversberg 25
220998;D;;5,0,0;;;VfR Garching 17-20/Hallescher FC 21-23/Dynamo Dresden 23-24/Elversberg 24
240799;Norwegen;;5,0,0;;;Elversberg 25
250906;D;;8,0,1;;;Elversberg 26
260104;D;;;;;
270695;D;;14,1,3;;;Carl Zeiss Jena 19-20/Hamburger SV 21-22/Paderborn 22-24/Elversberg 24
280693;D;;;;;Fortuna Köln 15-18/Dynamo Dresden 18-20/Wehen Wiesbaden 20-22/Magdeburg 22-23/Elversberg 23
290407;D;;12,5,3;;M1P1;Leverkusen 24-25/Bochum 25/Elversberg 26
290489;D;;;;;Stuttgart 07-08/Energie Cottbus 09-10/Heidenheim 10-12/Osnabrück 13-17/Elversberg 17-23`,
sge: `010108;Dänemark;;5,1,1;;;Eintracht Frankfurt 26
021093;Belgien;6,1;26,11,4;;;Dortmund 18-18/Eintracht Frankfurt 25
021199;Frankreich;;13,0,2;;;Eintracht Frankfurt 26
030692;D;21,0;347,66,25;66,17;W1M5P4;Dortmund 09-13/Bayern München 13-16/Dortmund 16-20/Eintracht Frankfurt 22
040105;Dänemark;24,1;48,2,3;;;Eintracht Frankfurt 24
100102;D;28,4;145,19,15;;E1P1;Dortmund 20-22/Eintracht Frankfurt 22
100104;D;23,1;55,2,10;1,0;;Eintracht Frankfurt 23
110403;Brasilien;13,0;23,0,0;;;Eintracht Frankfurt 23
110700;D;22,13;172,60,5;8,0;U1;Mainz 15-25/Eintracht Frankfurt 25
111104;D;;5,1,1;;;MSV Duisburg 22-23/Rot-Weiß Erfurt 24-25/Eintracht Frankfurt 26
111105;Türkei;21,8;52,14,5;;;Nürnberg 23-24/Eintracht Frankfurt 24
130903;D;5,1;19,9,2;3,0;;Gießen 24-24/Elversberg 25-25/Eintracht Frankfurt 26
170508;Schweden;5,0;9,0,1;;;Eintracht Frankfurt 26
170796;D;32,3;187,12,25;15,0;;Eintracht Trier 14-15/Kaiserslautern 16-17/Freiburg 17-20/Eintracht Frankfurt 23
180306;Japan;;9,0,1;;;Eintracht Frankfurt 26
190107;D;;;;;
190401;Nigeria;;14,1,5;;;Eintracht Frankfurt 26
220988;D;;15,0,1;;E1;Hoffenheim 10-16/Paderborn 11-12/Hoffenheim 13-16/Eintracht Frankfurt 21
221105;D;;12,0,1;;M1;Hannover 96 25/Eintracht Frankfurt 26
250502;D;34,0;107,0,4;;;Freiburg 21-23/Eintracht Frankfurt 26
251105;Brasilien;;1,0,1;;;Eintracht Frankfurt 26
261005;D;5,0;22,0,2;;;Eintracht Frankfurt 25/Elversberg 24-25
281102;Algerien;28,2;94,6,8;;;Eintracht Frankfurt 23
290390;USA;1,0;265,13,48;;E1P1;Nürnberg 10-14/Eintracht Frankfurt 14
301104;Marokko;17,2;25,2,1;;;Eintracht Frankfurt 26
Niko Ilicevic;D;;5,0,0;;;Eintracht Frankfurt 26`,
svw: `010296;Österreich;;;;;Werder Bremen 26
010607;D;;;;;
040502;Frankreich;2,0;20,1,2;;;Werder Bremen 24
060400;Belgien;16,1;66,3,13;;;Werder Bremen 23
060798;Österreich;33,3;75,11,8;;;Werder Bremen 24
081205;Polen;;8,1,1;;;Magdeburg 25/Werder Bremen 26
090293;D;;171,67,13;25,14;K1Z1;Nürnberg 14-16/Hannover 96 16-19/Werder Bremen 19-23/Dortmund 23-24/Werder Bremen 26
090907;D;2,0;14,1,2;;;Werder Bremen 25
110206;D;;;;;
130402;Estland;2,0;16,0,0;;;Werder Bremen 25
140397;Polen;;52,4,6;;;Fortuna Düsseldorf 19-25/Werder Bremen 23-24/Hertha BSC 25
140495;D;14,0;284,9,55;2,0;U1;Nürnberg 13-15/Hertha BSC 15-22/Werder Bremen 22
151100;D;33,5;89,16,4;;;Dortmund 22-23/Werder Bremen 23
160398;Österreich;30,1;200,4,50;;M3P1;Bayern München 17-18/Werder Bremen 18
170198;D;19,0;149,3,26;;U1Z1;Arminia Bielefeld 19-22/Werder Bremen 22
170303;Brasilien;20,1;56,1,6;;M1P1;Leverkusen 23/Werder Bremen 26
170706;Frankreich;;;;;
180602;Senegal;;;;Z1;Schalke 26
180803;Niederlande;;12,0,2;;;Werder Bremen 26
180890;D;;;;;Viktoria Aschaffenburg 09-09/Wehen Wiesbaden 11-19/Hansa Rostock 19-24
190299;Belgien;31,0;102,0,20;;;Werder Bremen 23
190807;D;;8,0,0;;;Werder Bremen 26
210494;D;;240,20,39;;U1M2P1;Bayern München 12-15/Kaiserslautern 13-13/Hertha BSC 15-18/Leverkusen 18-21/Werder Bremen 21
210703;Polen;;7,0,0;;;Werder Bremen 26
220206;D;8,1;11,1,0;;;Werder Bremen 25
230307;D;;;;;
250304;D;20,1;40,3,5;;Z1;Schalke 21-24/Werder Bremen 24
250607;D;15,1;16,1,1;;;Werder Bremen 24/Dynamo Dresden 26
270999;D;11,0;76,4,4;;;Osnabrück 18-20/Werder Bremen 20
271296;Schweiz;;22,2,1;;;Greuther Fürth 21-22/Fortuna Düsseldorf 25/Werder Bremen 26
290404;Spanien;;14,0,2;;;Werder Bremen 26`,
tsg: `020690;D;34,0;537,0,13;13,0;;Freiburg 09-14/Hoffenheim 14
050202;D;29,8;67,12,2;;Z1;Köln 19-25/Greuther Fürth 23-24/Hoffenheim 25
050605;D;;;;;1860 München 21
070703;D;;19,2,1;3,0;;Hoffenheim 23-24/Karlsruher SC 24-25/Elversberg 25/Hoffenheim 26
080802;D;33,10;55,12,3;;;Hoffenheim 20-23/Elversberg 24-25/Hoffenheim 25
090204;D;;;;;
110307;D;;;;;Paderborn 24
110804;D;5,0;46,0,10;;;Hoffenheim 21-25/Holstein Kiel 26
140308;D;;4,0,0;;;Hoffenheim 26
150106;D;22,2;42,3,5;;;Hoffenheim 24
160201;Niederlande;30,4;40,4,12;;;Hoffenheim 25
160606;D;;3,0,0;;;Bochum 25/Hoffenheim 26
190691;Kroatien;34,14;334,141,25;;;Hoffenheim 16
230204;Schweiz;33,0;47,1,9;;;Hoffenheim 25
250300;Türkei;25,4;148,17,36;;Z1;Stuttgart 19-19/Schalke 19-21/Hoffenheim 22
250702;Tschechien;5,0;98,20,5;;M1P1;Leverkusen 22-24/Hoffenheim 24
260501;Österreich;32,3;64,5,6;;;Hoffenheim 24
281100;D;;6,0,0;;;Hoffenheim 20
300501;Österreich;25,4;133,16,26;;;Arminia Bielefeld 21-22/Wolfsburg 22/Hoffenheim 26`,
koe: `020405;D;;5,1,1;;;Viktoria Köln 23-25/Köln 26
041105;England;11,0;25,0,5;;;Köln 26
070704;Niederlande;14,0;14,0,0;;;Köln 25
100595;Tunesien;25,0;205,20,26;;;Köln 19-23/Eintracht Frankfurt 23/Köln 26
110807;England;;13,3,2;;;Köln 26
120289;D;;256,0,17;6,0;W1;Hannover 96 10-16/Stuttgart 17-19/Hannover 96 19-25/Köln 20
120808;D;;;;;
140208;Frankreich;;;;;
150106;D;;;;;
160299;Bosnien und Herzegowina;;2,0,0;;Z1;Köln 25/Preußen Münster 26
170597;Belgien;14,1;22,1,3;;;Köln 25
180798;Ghana;;6,0,2;;;Köln 26
190108;Großbritannien;;6,0,0;;;Köln 26
190596;D;24,5;187,31,7;7,2;Z1;Eintracht Frankfurt 14-16/Hamburger SV 16-18/Freiburg 18-20/Wolfsburg 21-23/Köln 23
210198;Kroatien;;104,3,16;;;Stuttgart 18-23/Köln 26
220601;D;26,0;116,3,23;;P2;Nürnberg 20-22/Schalke 22-23/Mainz 23-24/Bochum 25-25/Köln 25
230303;Island;31,1;45,2,8;;;Fortuna Düsseldorf 23-25/Köln 25
230699;D;24,2;124,8,8;;Z1;Hannover 96 18-22/Köln 22
230998;Schweiz;16,0;24,0,6;;Z1;Köln 25
240105;Australien;;12,0,3;;;Köln 26
250495;D;34,0;135,0,4;;U1Z1;Hoffenheim 13-14/Osnabrück 15-16/Dynamo Dresden 16-18/Köln 21
260502;D;26,3;145,11,21;;Z1;Köln 19
260806;D;34,13;47,20,6;3,0;;Viktoria Köln 24-25/Köln 25
270100;Norwegen;31,0;42,1,6;;;Köln 25
280597;D;;;;Z1;Hoffenheim 13-16
280798;D;29,7;57,10,4;;E1;Eintracht Frankfurt 20-22/Greuther Fürth 22-23/Kaiserslautern 23-25/Köln 25
290393;D;32,5;191,35,16;;Z1;Magdeburg 18-20/Union Berlin 19-21/Schalke 21-23/Hoffenheim 23-25/Köln 25
290598;Georgien;;12,0,1;;;Nürnberg 25/Köln 26`,
m05: `010797;Frankreich;10,0;118,9,24;;;Mainz 22
020692;D;;211,0,6;;Z1;Arminia Bielefeld 14-15/Hertha BSC 20-23/Schalke 22-23/Union Berlin 23-25/Mainz 26
030902;D;;10,0,2;;;Verl 23-25/Nürnberg 25/Mainz 26
041203;D;;;;;Viktoria Berlin 22-23
061098;DR Kongo;8,1;99,22,11;;;Stuttgart 19-24/Mainz 26
081099;D;21,0;74,1,4;;P1Z1;Union Berlin 17-20/Chemnitzer FC 20-20/Dortmund 20-22/Heidenheim 22-25/Mainz 25
090295;Suriname;14,3;132,23,15;;;Union Berlin 19-24/Mainz 26
090797;D;29,6;111,30,10;;;Carl Zeiss Jena 18-19/Wehen Wiesbaden 19-21/Darmstadt 21-23/Augsburg 23/Mainz 26
100892;Südkorea;28,4;163,30,20;;;Holstein Kiel 18-21/Mainz 21
101002;D;30,5;83,15,8;;;Mainz 20-22/Karlsruher SC 22-24/Mainz 24
130901;D;33,5;47,8,5;;;Dynamo Dresden 20-22/Hamburger SV 22/Mainz 26
140597;Österreich;16,0;137,3,37;;;Hoffenheim 15-22/Mainz 26
170501;D;14,1;86,17,5;;;Wehen Wiesbaden 20-23/Union Berlin 23-25/Mainz 25
260708;Elfenbeinküste;;;;;
271096;D;26,12;296,39,46;14,1;U1;Hoffenheim 12-19/Leverkusen 19-24/Mainz 24
280407;D;;5,0,0;;;Mainz 26
281094;D;10,0;217,0,15;;;Mainz 10-11/Holstein Kiel 15-17/Mainz 17
290194;Österreich;29,1;126,5,24;;;Kaiserslautern 16-18/Mainz 18
290402;D;31,2;101,5,23;;P1Z1;RB Leipzig 20-21/Köln 22/Mainz 26
300701;Japan;10,0;10,0,1;;;Mainz 25
310106;Finnland;;3,0,0;;;Mainz 26
310194;D;29,2;336,13,108;;U1E1;Leverkusen 12-14/Augsburg 14-17/Leverkusen 17-19/Eintracht Frankfurt 19-21/Mainz 21`,
hsv: `060505;D;;7,0,0;;;Wolfsburg 23-24/Osnabrück 24-25/Dynamo Dresden 25/Hamburger SV 26
060698;Gambia;15,1;35,1,3;;;Hamburger SV 16
070897;D;24,0;104,5,16;;;Hertha BSC 16-22/Hamburger SV 25
080194;D;19,3;32,5,0;;;Kaiserslautern 16-17/Heidenheim 17-19/Mainz 21-21/Hamburger SV 21/Wolfsburg 26
080305;D;;;;;Hamburger SV 25-25/Viktoria Köln 25
090207;D;10,0;21,0,3;;;Hamburger SV 23/Elversberg 25
131007;D;;;;;
131192;Portugal;33,0;53,0,3;;;Osnabrück 13-15/Paderborn 15-16/Darmstadt 16-19/Hamburger SV 19
150107;D;2,0;7,1,3;;;Hamburger SV 26
150694;Dänemark;15,1;256,52,19;;P2;RB Leipzig 13-25/Hamburger SV 25
161101;Kroatien;;4,0,1;;;Hamburger SV 21
190600;D;32,0;69,0,22;;;Preußen Münster 20-23/Holstein Kiel 23-25/Hamburger SV 25
200107;Norwegen;11,0;20,0,3;;;Hamburger SV 25
200705;D;16,1;16,1,0;;;Hamburger SV 24
210208;D;;1,0,0;;;Hamburger SV 26
220399;Belgien;;151,12,26;;;Köln 19-21/Wolfsburg 21-25/Hamburger SV 26
230402;Norwegen;;13,0,2;;;Hamburger SV 26
230501;Dänemark;7,1;20,3,2;;;Hamburger SV 26
240398;Schweiz;29,0;35,3,7;;;Hamburger SV 22
250401;Niederlande;6,0;7,0,0;;;Dortmund 21-22/Hamburger SV 23/Elversberg 26
291102;Norwegen;1,0;2,0,0;;;Hamburger SV 26
311201;Marokko;;12,0,4;;;Hamburger SV 26
Jannes von Diczelski;D;;1,0,0;;;Hamburger SV 26
Louis Lemke;D;1,0;8,0,0;;;Hamburger SV 26`,
scp: `010496;D;;13,1,0;;M1;Carl Zeiss Jena 19-20/Magdeburg 20-22/Paderborn 22
011203;D;;22,1,0;;M3;Bayern München 22-25/Mainz 24-25/Paderborn 26
041003;D;;;;;Rot-Weiß Koblenz 22-23/Erzgebirge Aue 25
041099;D;27,4;101,16,15;;Z1;Würzburger Kickers 21-21/Schalke 21-22/Paderborn 22-23/Heidenheim 23/Paderborn 26
060206;D;;;;;
070800;D;;;;;Balingen 22-23/Stuttgarter Kickers 24-25/Energie Cottbus 25
080504;D;;8,0,0;;;Viktoria Köln 23-25/Paderborn 25
080898;D;;;;;Viktoria Berlin 18-19/Hallescher FC 22-24/Verl 24
110298;D;;15,2,0;;M2;Augsburg 18-21/Kaiserslautern 21-22/Rot-Weiss Essen 22-24/Paderborn 24
120102;D;;14,0,2;;Z1;St. Pauli 24-24/Paderborn 24
120304;D;;14,5,1;;;Karlsruher SC 21-23/Astoria Walldorf 23-24/Paderborn 25
121104;D;;;;;Magdeburg 26/Paderborn 26
130399;D;;11,0,1;;;Bochum 16-19/Jahn Regensburg 19-21/Verl 21-25/Nürnberg 25/Paderborn 26
131104;USA;;14,1,1;;;MSV Duisburg 23-24/Paderborn 24
131206;D;;6,2,1;;;Ingolstadt 23-25/Paderborn 26
150504;D;;13,0,2;;;Paderborn 23
150790;D;;87,13,13;;;Energie Cottbus 14-16/Paderborn 16-22/Union Berlin 22-23/Augsburg 23-24/Paderborn 24
150799;D;;;;;Lippstadt 18-19/Preußen Münster 19-22/Paderborn 22
160201;D;;6,0,0;;C1M2P1;Dynamo Dresden 22-25/Verl 23-23/SSV Ulm 25-25/Preußen Münster 25/Paderborn 26
170303;D;;14,0,0;;;Greuther Fürth 24-25/Hannover 96 25/Paderborn 26
171204;D;;;;;Waldhof Mannheim 23-25/Paderborn 26/Dynamo Dresden 26
180603;Bosnien und Herzegowina;1,0;2,0,0;;;Hoffenheim 25/Paderborn 26
231000;Frankreich;28,5;39,6,2;;;Eintracht Braunschweig 23-25/Hamburger SV 25/Paderborn 26
240805;D;;6,0,0;;;Paderborn 25
280208;D;;;;;
290606;Österreich;;5,0,0;;;1860 München 23/Paderborn 26
300698;D;;;;;Osnabrück 17-22/Paderborn 22
301001;D;;12,0,1;;;Balingen 21-23/Paderborn 23
310105;D;;13,0,2;;;Stuttgart 22-23/SSV Ulm 24-24/Magdeburg 25/Paderborn 26
310798;D;;83,16,2;;P1Z1;Osnabrück 15-19/Dortmund 20-22/Köln 22-25/Paderborn 25`,
s04: `020306;D;;;;Z1;
030305;D;;11,0,2;;Z1;Schalke 24
040298;Österreich;2,0;33,3,2;;;Mönchengladbach 23-24/Werder Bremen 25/Schalke 26
050394;Türkei;;135,15,9;;Z2;Hoffenheim 10-14/Hannover 96 14-18/Fortuna Düsseldorf 18-21/Schalke 22
050794;D;;42,7,8;24,2;;Union Berlin 23-24/Schalke 26
060507;D;;2,0,0;;Z1;Schalke 26
060596;D;;5,0,0;;Z1;Würzburger Kickers 18-19/Kaiserslautern 19-21/Sandhausen 21-23/Hansa Rostock 23-24/Schalke 24
060601;Österreich;9,1;61,4,6;;;Freiburg 23/Schalke 26
061098;D;;3,0,0;;Z1;Verl 18-20/Paderborn 20-23/Schalke 23
081097;Österreich;;93,8,14;;Z2;Köln 21-25/Schalke 26
111197;D;;;;Z1;Hansa Rostock 18-19/Carl Zeiss Jena 19-20/Waldhof Mannheim 20-22/Eintracht Braunschweig 22-24/Schalke 24
130702;D;;13,0,0;;Z1;Alemannia Aachen 24-25/Schalke 25
141198;Frankreich;;24,2,2;;Z1;Schalke 23
150391;D;;68,0,1;;Z2;Hansa Rostock 10-13/Energie Cottbus 14-15/Heidenheim 15/Schalke 26
150593;Tschechien;;;;Z1;Schalke 23
170386;Bosnien und Herzegowina;;122,66,16;;M1K1Z1;Wolfsburg 07-11/Schalke 26
180401;Schweiz;;5,1,1;;Z1;Schalke 24
Mika Khadr;D;;;;Z1;
Zaid Tchibara;Togo;;;;Z1;Schalke 25
211100;Frankreich;;67,8,11;;;Eintracht Frankfurt 22-25/Schalke 26
220106;D;;;;Z1;
220693;D;;109,0,4;;Z1;Mainz 11-16/Union Berlin 20-21/Schalke 25
230297;D;;32,2,3;;Z1;Hamburger SV 15-17/Unterhaching 17-19/Holstein Kiel 19-25/Schalke 25
240505;D;;;;Z1;Schalke 24
240806;D;;;;;
250397;D;;70,0,4;;Z2;Rot-Weiss Essen 16-19/Schalke 19-22/Hansa Rostock 22-22/Holstein Kiel 22-25/Schalke 25
251199;Frankreich;;9,1,0;;Z1;Schalke 24
260196;Südkorea;;32,2,4;;P1;Hamburger SV 18-19/RB Leipzig 20-21/Schalke 26
310897;Türkei;;14,0,3;;Z1;Eintracht Braunschweig 23-24/Schalke 25`,
fcu: `010199;Elfenbeinküste;;9,1,0;;;Union Berlin 26
020494;D;28,0;281,21,46;;U1;Unterhaching 12-14/Hoffenheim 14-15/Bochum 15-16/Freiburg 16-22/Union Berlin 22
020804;D;30,0;59,1,9;;Z1;Union Berlin 22/St. Pauli 24-24
040299;Ghana;29,1;64,3,8;;;Hannover 96 22-24/Werder Bremen 24-25/Union Berlin 25
040892;Dänemark;30,0;162,0,10;;;Eintracht Frankfurt 18-20/Schalke 20-21/Union Berlin 21
060197;Schweiz;;14,1,2;;;Union Berlin 26
060703;Belgien;;12,0,6;;;Union Berlin 26
070306;D;;;;;
070996;D;22,1;110,12,12;;;Heidenheim 15-19/Darmstadt 19-24/Union Berlin 22/Schalke 23-23
081104;D;33,5;33,5,1;;;Paderborn 23-25/Union Berlin 25
090499;Frankreich;13,1;65,2,8;;;Hoffenheim 22-25/Union Berlin 25
090997;D;;156,4,21;;;1860 München 14-17/Wolfsburg 17-20/Augsburg 19-23/Union Berlin 26
121106;D;;;;;VSG Altglienicke 25-25
130499;Ungarn;28,2;112,5,10;;;Union Berlin 22
131295;D;6,0;174,8,16;;;Schalke 14-16/Union Berlin 18-22/Mönchengladbach 22/Union Berlin 26
160895;Kroatien;11,1;64,3,9;;;Union Berlin 23
181298;D;1,0;2,0,0;;;Kaiserslautern 20-22/Hamburger SV 22-25/Union Berlin 25
190207;D;;5,0,1;;;Union Berlin 26
200596;Dänemark;3,0;133,13,9;;;Hoffenheim 19-24/Union Berlin 24
200999;Südkorea;28,4;176,19,8;;M1P2;Bayern München 18-19/Freiburg 19-23/Stuttgart 23-24/Union Berlin 24
201203;Österreich;31,3;66,7,15;;;Union Berlin 24
240287;Österreich;29,0;202,3,37;;;Union Berlin 14
270194;Tunesien;32,5;297,14,64;;;Stuttgart 12-14/RB Leipzig 14-17/Augsburg 17-21/Union Berlin 21
280904;D;18,1;29,2,5;;;Sandhausen 23-24/Magdeburg 24-25/Union Berlin 25
291004;D;21,2;62,7,8;;;Dortmund 22-23/Holstein Kiel 23-24/Union Berlin 24
Linus Güther;D;1,0;4,0,1;;;Union Berlin 26`,
bmg: `010100;D;;3,0,0;;;Erzgebirge Aue 21-22/Mönchengladbach 26
050605;D;15,0;51,1,3;;;Werder Bremen 21-23/Mönchengladbach 23
060407;Guinea-Bissau;;1,0,0;;;Mönchengladbach 26
061096;Niederlande;30,5;42,6,10;;;Mönchengladbach 25
080998;Schweden;;11,1,0;;;Darmstadt 24/Mönchengladbach 26
110896;Frankreich;28,2;89,11,1;;;Mönchengladbach 23
120191;D;21,0;33,0,2;;;Chemnitzer FC 15-16/Elversberg 16-17/Saarbrücken 17-23/Mainz 23/Mönchengladbach 26
120407;Polen;;4,0,1;;;Mönchengladbach 26
140508;D;;7,0,1;;;Mönchengladbach 26
160304;D;23,0;61,1,8;;;Mönchengladbach 23
160397;D;17,0;218,24,33;10,2;Z1;1860 München 12-17/Fortuna Düsseldorf 17-18/Mönchengladbach 18
181101;D;;4,0,0;;;Mönchengladbach 20-23/Alemannia Aachen 25
200203;D;;7,0,0;;;Karlsruher SC 23/Mönchengladbach 26
201103;Japan;;10,0,4;;;Mönchengladbach 26
210298;D;30,2;70,3,9;;;Holstein Kiel 18-24/Verl 20-21/Mönchengladbach 24
211097;D;34,0;88,0,3;;;Union Berlin 19-20/Osnabrück 20-21/Viktoria Köln 21-22/Mönchengladbach 22
220388;D;;55,0,2;;U1Z1;Kaiserslautern 06-15/Mönchengladbach 15
230700;D;;;;;Hannover 96 22/Mönchengladbach 26
240703;Schweden;13,1;23,3,2;;;Mönchengladbach 26
260899;Ukraine;;1,0,0;;;Mönchengladbach 26
270197;Japan;;83,6,15;;Z1;Schalke 21-22/Mönchengladbach 22
270893;Österreich;29,1;211,21,35;;;Bochum 16-18/Fortuna Düsseldorf 18-20/Mainz 20-22/Bochum 22-24/Mönchengladbach 24
270898;D;8,1;114,16,10;;;Hoffenheim 13-19/Nürnberg 19-21/Arminia Bielefeld 21-23/Mönchengladbach 23
290703;Südkorea;26,3;33,3,5;;;Nürnberg 22-25/Mönchengladbach 25
300507;D;;1,0,0;;;Mönchengladbach 26
300999;Japan;32,3;75,16,8;;;Holstein Kiel 23-25/Mönchengladbach 25
310895;D;3,0;100,31,12;6,4;Z2;Energie Cottbus 13-15/Freiburg 15-19/Heidenheim 16-24/Mönchengladbach 24
311202;USA;32,2;167,8,26;;;Mönchengladbach 21
Wael Mohya;D;15,2;29,6,2;;;Mönchengladbach 25`,
});

// Bundesliga-Tore 2025/26 der Spieler ohne DFB-Profil, Quelle: OpenLigaDB (von Freiwilligen gepflegt). Wer fehlt, hat dort kein Tor.
toreOhneProfil({
  'Jens Stage': 10, 'Rômulo': 9, 'Fábio Vieira': 7, 'Malik Tillman': 6, 'Oliver Burke': 6, 'Christian Kofane': 5, 'Albert Sambi Lokonga': 5, 'Andrej Ilic': 5, 'Ritsu Doan': 5,
  'Samuel Mbangula': 3, 'Martin Terrier': 3, 'Eren Sami Dinkci': 3, 'Adam Daghim': 2, 'Andreas Hanche-Olsen': 2, 'Silvan Widmer': 2, 'Stefan Bell': 2, 'Danny da Costa': 2, 'Johan Bakayoko': 2,
  'Kaishu Sano': 1, 'Vladimír Coufal': 1, 'Albian Hajdari': 1, 'Lucas Vázquez': 1, 'Kacper Potulski': 1, 'Nicolás Capaldo': 1, 'Valentin Gendrey': 1, 'Robin Hranac': 1, 'Patrick Osterhage': 1, 'Marin Ljubicic': 1,
});
