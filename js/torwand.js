'use strict';
// Torwandschiessen: 3 unten, 3 oben – zwei Mal im richtigen Moment tippen

spiele.torwand = {
  titel: 'Torwand', von: 'spielen',
  kurz: () => profil.best.torwand ? `Bestwert ${profil.best.torwand} von 6` : '',
  start(buehne) {
    const LOCH = { unten: [655, 420], oben: [345, 225] }, RADIUS = 56, WAND = [220, 120, 560, 400];
    let schuetzen, schuss, treffer, phase, uhr, x, y, meldung;
    const neu = () => { schuetzen = vfbElf('MS'); schuss = 0; treffer = []; bereit(); };
    const bereit = () => { phase = 'breite'; uhr = zufall(0, 3); $('info').textContent = `Schuss ${schuss + 1} von 6`; };
    const loch = () => schuss < 3 ? LOCH.unten : LOCH.oben;
    const pendel = (a, b, tempo) => a + (b - a) * (.5 + .5 * Math.sin(uhr * tempo));
    neu();
    return leinwand(buehne, {
      runter() {
        if (phase === 'breite') { phase = 'hoehe'; uhr = zufall(0, 3); ton.klick(); }
        else if (phase === 'hoehe') { phase = 'flug'; uhr = 0; ton.schuss(); }
      },
      schritt(dt) {
        uhr += dt;
        const tempo = 1.7 + (schuss % 3) * .35;
        if (phase === 'breite') x = pendel(WAND[0] + 30, WAND[0] + WAND[2] - 30, tempo);
        if (phase === 'hoehe') y = pendel(WAND[1] + 30, WAND[1] + WAND[3] - 30, tempo);
        if (phase === 'flug' && uhr > .45) {
          const d = Math.hypot(x - loch()[0], y - loch()[1]), drin = d < RADIUS - 8;
          treffer.push(drin); phase = 'pause'; uhr = 0;
          meldung = drin ? eins(['Drin!', 'Versenkt!', 'Sauber!']) : d < RADIUS + 22 ? 'Lochrand!' : 'Holz!';
          drin ? ton.tor() : ton.daneben();
        }
        if (phase === 'pause' && uhr > 1.1) {
          if (++schuss < 6) return bereit();
          const n = treffer.filter(Boolean).length, neuBest = bestwert('torwand', n);
          phase = 'ende';
          spielende(`${n} von 6 Treffern`, neuBest ? 'Das ist dein neuer Bestwert.' : n > 3 ? 'Starke Serie.' : 'Tipp: Warte ruhig ein, zwei Durchgänge ab, bevor du tippst.', n * 8, neu);
        }
      },
      male(c) {
        c.fillStyle = '#27478c'; c.fillRect(0, 0, B, H);
        c.fillStyle = '#1f3a75'; for (let i = 0; i < B; i += 100) c.fillRect(i, 0, 50, H);
        rasen(c, 500);
        strich(c, [[260, 520], [240, 575]], 16, '#6b4a2b'); strich(c, [[740, 520], [760, 575]], 16, '#6b4a2b');
        c.fillStyle = '#fff'; c.fillRect(...WAND);
        c.fillStyle = '#e2001a'; c.fillRect(WAND[0], 288, WAND[2], 72);
        c.lineWidth = 10; c.strokeStyle = '#1b1d24'; c.strokeRect(...WAND);
        Object.values(LOCH).forEach(l => {
          const dran = l === loch() && phase !== 'ende';
          kreis(c, l[0], l[1], RADIUS + 8, dran ? '#ffd21f' : '#1b1d24');
          kreis(c, l[0], l[1], RADIUS, '#14285a');
        });
        if (phase === 'breite' || phase === 'hoehe') {
          c.fillStyle = 'rgba(27,29,36,.85)';
          c.fillRect(x - 3, WAND[1], 6, WAND[3]);
          if (phase === 'hoehe') { c.fillRect(WAND[0], y - 3, WAND[2], 6); kreis(c, x, y, 9, '#ffd21f'); }
        }
        if (phase === 'flug') { const p = klemme(uhr / .45, 0, 1); ball(c, 500 + (x - 500) * p, 610 + (y - 610) * p, 40 - 12 * p, p * 8); }
        else if (phase === 'pause') { if (!treffer[treffer.length - 1]) ball(c, x, y + uhr * uhr * 300, 28, uhr * 4); }
        else ball(c, 500, 610, 40);
        for (let i = 0; i < 6; i++) kreis(c, 370 + i * 52, 50, 17, treffer[i] === undefined ? '#4a66a5' : treffer[i] ? '#3fbf6b' : '#e2001a');
        plakette(c, schuetzen[Math.min(schuss, 5)], 112, 300, 76, '#ffd21f', true);
        if (phase === 'pause') schreibe(c, meldung, 500, 92, 40, '#ffd21f', 'center', 800);
        else if (phase !== 'ende') schreibe(c, phase === 'breite' ? 'Tippen, wenn der Strich durchs gelbe Loch geht' : phase === 'hoehe' ? 'Jetzt noch die Höhe' : '', 500, 92, 25, '#fff', 'center', 600);
      },
    });
  },
};
