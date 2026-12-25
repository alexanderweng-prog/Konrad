'use strict';
// Startseite, Übersichten für Spielen und Lernen, Profil

/** Kachel mit gezeichnetem Bild; male(c) zeichnet auf 300 x 200. */
function kachel(schluessel, titel, male, klein) {
  const b = document.createElement('button'), cv = document.createElement('canvas'), c = cv.getContext('2d');
  b.className = 'kachel';
  cv.width = 900; cv.height = 600; c.scale(3, 3);
  male(c);
  const text = document.createElement('span');
  text.innerHTML = `<b>${sicher(titel)}</b><small>${sicher(klein || '')}</small>`;
  b.append(cv, text);
  b.onclick = () => { ton.klick(); oeffne(schluessel); };
  return b;
}
const grund = (c, f) => { c.fillStyle = f; c.fillRect(0, 0, 300, 200); };
const wiese = (c, y = 0) => { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#2f8a4e' : '#2a7f47'; c.fillRect(i * 50, y, 50, 200); } };
const emoji = (c, z, x, y, g) => { c.font = `${g}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(z, x, y); };
const tor = (c, x, y, b, h) => {
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; c.beginPath();
  for (let i = x; i <= x + b; i += 10) { c.moveTo(i, y); c.lineTo(i, y + h); }
  for (let i = y; i <= y + h; i += 10) { c.moveTo(x, i); c.lineTo(x + b, i); }
  c.stroke(); strich(c, [[x, y + h], [x, y], [x + b, y], [x + b, y + h]], 6, '#fff');
};
const BILDER = {
  spielen(c) { grund(c, '#8fd0ee'); wiese(c, 96); tor(c, 86, 24, 200, 80); figur(c, 196, 108, 62, { trikot: '#ffb000', hose: '#1b1d24', haut: HAUT, arme: 'hoch', dreh: -.5, handschuh: true }); figur(c, 112, 176, 104, { ...VFB, schritt: 1.6 }); ball(c, 150, 48, 12, 1); },
  lernen(c) {
    grund(c, '#1f4d44'); schreibe(c, '3 · 12 = 36', 150, 30, 25, '#fff', 'center', 500);
    strich(c, [[84, 112], [84, 66], [134, 112], [84, 112]], 2.5, '#ffd21f'); schreibe(c, 'a', 77, 90, 14, '#fff'); schreibe(c, 'b', 108, 123, 14, '#fff');
    figur(c, 196, 176, 118, { ...VFB, arme: 'seite' }); ball(c, 118, 158, 15);
  },
  live(c) {
    grund(c, '#23262f'); [40, 260].forEach(x => { strich(c, [[x, 150], [x, 34]], 4, '#5c6370'); for (let i = 0; i < 6; i++) kreis(c, x - 12 + (i % 3) * 12, 20 + Math.floor(i / 3) * 12, 5, '#fff7c9'); });
    c.fillStyle = '#000'; c.fillRect(66, 34, 168, 92); schreibe(c, '2:1', 150, 78, 74, '#ffd21f', 'center', 800); schreibe(c, "87'", 150, 116, 17, '#fff'); wiese(c, 150);
  },
  elfmeter(c) { grund(c, '#7c1220'); wiese(c, 116); tor(c, 45, 22, 210, 100); figur(c, 185, 130, 78, { trikot: '#5b2d8e', hose: '#5b2d8e', haut: HAUT, arme: 'hoch', dreh: .9, handschuh: true }); ball(c, 82, 52, 15, .5); },
  manager(c) { wiese(c); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.5; c.strokeRect(12, 8, 276, 148); c.beginPath(); c.moveTo(150, 8); c.lineTo(150, 156); c.arc(150, 82, 28, -1.57, 4.71); c.stroke(); [[40, 82], [90, 40], [90, 124], [130, 82], [205, 50], [205, 114]].forEach(([x, y]) => { kreis(c, x, y, 11, '#fff'); c.fillStyle = '#e2001a'; c.fillRect(x - 10.4, y - 4, 20.8, 8); }); c.setLineDash([7, 6]); strich(c, [[130, 82], [170, 60], [250, 74]], 3.5, '#ffd21f'); c.setLineDash([]); },
  fuenf(c) { wiese(c); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(150, 0); c.lineTo(150, 160); c.moveTo(190, 80); c.arc(150, 80, 40, 0, 7); c.stroke(); figur(c, 92, 128, 84, { ...VFB, schritt: 1.4 }); ball(c, 130, 124, 11); figur(c, 178, 142, 84, { trikot: '#1c4fb7', ring: '#ffffff', hose: '#1c4fb7', haut: HAUT, schritt: 4.2 }); figur(c, 246, 86, 66, { trikot: '#1c4fb7', ring: '#ffffff', hose: '#1c4fb7', haut: HAUT, schritt: 2 }); figur(c, 36, 82, 66, { ...VFB, schritt: 5 }); },
  abwehr(c) { wiese(c); strich(c, [[-10, 46], [120, 46], [120, 124], [310, 124]], 40, '#dcb980'); [[22, 0], [68, 10]].forEach(([x], i) => figur(c, x, 64, 46, { trikot: '#fde100', hose: '#111', haut: HAUT, schritt: i + 1 })); figur(c, 172, 92, 62); ball(c, 118, 58, 8); kreis(c, 62, 118, 18, '#ffb000'); strich(c, [[62, 116], [78, 98]], 15, '#1b1d24'); },
  torwand(c) { grund(c, '#27478c'); c.fillStyle = '#fff'; c.fillRect(50, 18, 200, 128); c.fillStyle = '#e2001a'; c.fillRect(50, 70, 200, 24); c.lineWidth = 5; c.strokeStyle = '#1b1d24'; c.strokeRect(50, 18, 200, 128); [[96, 52], [204, 112]].forEach(([x, y]) => { kreis(c, x, y, 25, '#ffd21f'); kreis(c, x, y, 21, '#14285a'); }); ball(c, 200, 110, 14); },
  hochhalten(c) { grund(c, '#8fd0ee'); wiese(c, 140); figur(c, 96, 160, 96, { ...VFB, arme: 'seite' }); ball(c, 96, 32, 19); emoji(c, '🥨', 182, 48, 44); emoji(c, '🦆', 238, 100, 44); },
  quartett(c) { grund(c, '#5b2d8e'); [[-.22, 92, '#fde100'], [0, 150, '#fff'], [.22, 208, '#1c63b7']].forEach(([w, x, f]) => { c.save(); c.translate(x, 86); c.rotate(w); c.fillStyle = '#fff'; c.fillRect(-36, -54, 72, 112); c.fillStyle = '#cfd6de'; c.fillRect(-31, -49, 62, 58); figur(c, 0, 26, 74, { trikot: f, ring: f === '#fff' ? '#e2001a' : null, hose: f, haut: HAUT }); c.fillStyle = '#fff'; c.fillRect(-36, 9, 72, 49); [18, 30, 42].forEach(y => { c.fillStyle = y === 30 && !w ? '#e2001a' : '#cfd4dc'; c.fillRect(-29, y, 58, 7); }); c.restore(); }); },
  werbinich(c) {
    grund(c, '#1c4fb7'); const F = { h: '#4a2a1a', s: '#e9bd94', d: '#c98f62', a: '#1b1d24', t: '#e2001a', w: '#ffffff' };
    ['..hhhh..', '.hhhhhh.', '.hssssh.', '.sassas.', '.ssddss.', '..sdds..', '.wttttw.', 'wwttttww'].forEach((z, y) => [...z].forEach((f, x) => { if (F[f]) { c.fillStyle = F[f]; c.fillRect(82 + x * 17, 14 + y * 17, 17.4, 17.4); } }));
    schreibe(c, '?', 256, 70, 90, '#ffd21f', 'center', 800); schreibe(c, '?', 42, 94, 60, '#fff', 'center', 800);
  },
  trikot(c) { grund(c, '#12a79d'); [[62, { trikot: '#ffd21f', ring: '#7a3fc0', hose: '#7a3fc0', muster: 'streifen' }], [238, { trikot: '#1b1d24', ring: '#ff5fa8', hose: '#ff5fa8', muster: 'punkte' }], [150, VFB]].forEach(([x, o]) => figur(c, x, 176, x === 150 ? 150 : 126, { ...VFB, ...o, hinten: x === 150, nr: profil.nr })); },
  fritzle(c) { grund(c, '#8fd0ee'); wiese(c, 128); emoji(c, '🐊', 150, 88, 112); emoji(c, '🥨', 50, 60, 46); emoji(c, '❤️', 238, 44, 40); emoji(c, '⚽', 252, 128, 40); },
  album(c) { grund(c, '#e2001a'); c.fillStyle = '#fff'; c.fillRect(26, 18, 122, 134); c.fillRect(152, 18, 122, 134); [[36, 28], [92, 28], [36, 92], [92, 92], [162, 28], [218, 28], [162, 92], [218, 92]].forEach(([x, y], i) => { if (i === 5 || i === 6) { c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = '#9aa1ad'; c.strokeRect(x, y, 46, 52); c.setLineDash([]); return; } c.fillStyle = ['#cfd6de', '#fde100', '#1c63b7', '#1d9053', '#cfd6de', '', '', '#0a4b9e'][i]; c.fillRect(x, y, 46, 52); c.save(); c.beginPath(); c.rect(x, y, 46, 52); c.clip(); figur(c, x + 23, y + 92, 92, { ...VFB, trikot: i % 3 ? '#1b1d24' : '#fff', ring: i % 3 ? null : '#e2001a' }); c.restore(); }); },
  faenger(c) { grund(c, '#8fd0ee'); wiese(c, 142); figur(c, 150, 170, 92, { ...VFB, arme: 'hoch', handschuh: true }); ball(c, 104, 48, 13); emoji(c, '🏀', 152, 26, 28); emoji(c, '🎾', 198, 56, 26); },
  flug(c) { grund(c, '#4a7fc0'); [[96, 150, 18], [118, 144, 24], [142, 152, 17]].forEach(([x, y, r]) => kreis(c, x, y, r, '#cfe3f7')); figur(c, 124, 112, 84, { ...VFB, arme: 'hoch', dreh: 1.1 }); emoji(c, '⭐', 108, 40, 28); emoji(c, '⭐', 196, 138, 28); },
  jagd(c) { grund(c, '#7dbd5c'); [[116, 50], [184, 50], [116, 132], [184, 132]].forEach(([x, y], i) => { c.fillStyle = '#5b4030'; c.beginPath(); c.ellipse(x, y + 24, 28, 11, 0, 0, 7); c.fill(); emoji(c, ['👾', '🐥', '🐥', '👾'][i], x, y, 42); }); },
  sortieren(c) { grund(c, '#c65a00'); c.fillStyle = '#fff'; c.fillRect(104, 18, 92, 42); schreibe(c, '12 dm', 150, 40, 24, '#1b1d24'); strich(c, [[150, 66], [150, 84], [142, 76], [150, 84], [158, 76]], 4, '#fff'); [['m', 26], ['kg', 114], ['h', 202]].forEach(([t, x]) => { c.fillStyle = '#7a3600'; c.fillRect(x, 98, 72, 54); schreibe(c, t, x + 36, 126, 28); }); },
};

const kacheln = (ziel, liste) => liste.forEach(k => ziel.append(kachel(k, spiele[k].titel, BILDER[k], spiele[k].kurz && spiele[k].kurz())));

spiele.spielen = {
  titel: 'Spielen',
  start(buehne) {
    buehne.innerHTML = '<div class="uebersicht spiele"></div>';
    kacheln(buehne.firstChild, ['manager', 'fuenf', 'elfmeter', 'quartett', 'abwehr', 'torwand', 'hochhalten', 'werbinich', 'trikot', 'fritzle']);
  },
};
spiele.lernen = {
  titel: 'Lernen',
  start(buehne) {
    $('info').textContent = `Noch ${10 - profil.richtig % 10} richtige Antworten bis zum Päckchen`;
    buehne.innerHTML = `<div class="uebersicht lernen"><section><h2>Lernen und Üben</h2><div class="kapitel">${kapitelListe.map((k, i) => `<button class="reihe" data-k="${i}"><span class="icon">${k.icon}</span><span class="n">${sicher(k.titel)}<small>${k.fach}, ${sitzt(k)} von ${k.uebungen.length} sitzen</small></span><span class="balken"><i style="width:${sitzt(k) / k.uebungen.length * 100}%"></i></span></button>`).join('')}</div></section>
      <section><h2>Lernspiele</h2><div class="spiele"></div></section></div>`;
    buehne.querySelector('.kapitel').onclick = e => { const b = e.target.closest('[data-k]'); if (b) oeffne('kapitel-' + kapitelListe[b.dataset.k].id); };
    kacheln(buehne.querySelector('.spiele'), ['faenger', 'flug', 'jagd', 'sortieren', 'album']);
  },
};
kapitelListe.forEach(k => { spiele['kapitel-' + k.id] = kapitelSpiel(k); });

function zeichneStart() {
  $('nr').textContent = profil.nr;
  $('name').textContent = profil.name;
  $('muenzen').textContent = profil.muenzen;
  $('ton').textContent = profil.ton ? 'Ton ist an' : 'Ton ist aus';
  const ziel = $('wege');
  ziel.innerHTML = '';
  ziel.append(kachel('spielen', 'Spielen', BILDER.spielen), kachel('lernen', 'Lernen', BILDER.lernen));
  $('livebild').replaceChildren(kachel('live', 'Liga live', BILDER.live));
  $('minitabelle').innerHTML = miniTabelle();
  $('maskottchen').innerHTML = fritzleBild();
  zeichneCountdown();
}

function profilDialog() {
  dialog(`<h2>Dein Trikot</h2><label>Name<input id="eName" maxlength="14" value="${sicher(profil.name)}"></label><label>Rückennummer<input id="eNr" inputmode="numeric" maxlength="2" value="${profil.nr}"></label>`,
    [['Speichern', () => { profil.name = $('eName').value.trim() || 'Konrad'; profil.nr = klemme(parseInt($('eNr').value, 10) || 1, 1, 99); profilSichern(); zeichneStart(); }, true], ['Abbrechen']]);
}

$('profil').onclick = profilDialog;
$('minitabelle').onclick = () => oeffne('live');
$('countdown').onclick = () => { ton.klick(); spielDialog(); };
$('maskottchen').onclick = () => { ton.klick(); oeffne('fritzle'); };
$('ton').onclick = () => { profil.ton = !profil.ton; profilSichern(); zeichneStart(); ton.tor(); };
$('zurueck').onclick = zurueck;
$('hilfe').onclick = () => { ton.klick(); oeffne('hilfe'); };
$('hilfeHier').onclick = hilfeHier;
bildOder($('maskottchen'), 'bilder/maskottchen.png', FUCHS, src => { figurBild = src; $('maskottchen').innerHTML = fritzleBild(); });
bildOder($('wappen'), 'bilder/wappen.png', '');
// Sticker von Spielern, die nicht mehr im Kader sind, aufräumen
for (const id of Object.keys(profil.sticker)) if (!spieler[id]) delete profil.sticker[id];
zeichneStart();
tabelleLaden();
spielMelden();
setInterval(torSchauen, 40000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { spielMelden(); torSchauen(); } });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
