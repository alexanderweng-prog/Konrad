'use strict';
// Hochhalten: Ding antippen, bevor es runterfällt – alle 10 Berührungen kommt etwas anderes

spiele.hochhalten = {
  titel: 'Hochhalten', von: 'spielen',
  kurz: () => profil.best.hochhalten ? `Bestwert ${profil.best.hochhalten}` : '',
  start(buehne) {
    // schwer = Fallgeschwindigkeit
    const DINGE = [
      { name: 'Fussball', schwer: 780 }, { name: 'Luftballon', e: '🎈', schwer: 360 }, { name: 'Brezel', e: '🥨', schwer: 820 },
      { name: 'Melone', e: '🍉', schwer: 1050 }, { name: 'Ente', e: '🦆', schwer: 640, flattert: true }, { name: 'Pokal', e: '🏆', schwer: 980 },
      { name: 'Disco-Kugel', e: '🪩', schwer: 860 }, { name: 'Toastbrot', e: '🍞', schwer: 760 }, { name: 'Ufo', e: '🛸', schwer: 560, flattert: true },
    ];
    let kuenstler, o, n, ding, laeuft, extra, uhr, ansage, reihe;
    const neu = () => { kuenstler = vfbElf('AMS')[0]; o = { x: 500, y: 300, vx: 0, vy: 0, w: 0, r: 58 }; n = 0; reihe = mische(DINGE.slice(1)); ding = DINGE[0]; laeuft = false; extra = null; uhr = 0; ansage = 0; $('info').textContent = ''; };
    const zaehle = plus => {
      const stufe = Math.floor(n / 10);
      n += plus;
      $('info').textContent = `${n} ${n === 1 ? 'Berührung' : 'Berührungen'}`;
      if (Math.floor(n / 10) > stufe) { ding = reihe[(Math.floor(n / 10) - 1) % reihe.length]; ansage = 1.6; ton.tor(); }
    };
    neu();
    return leinwand(buehne, {
      runter(x, y) {
        const dx = o.x - x, dy = o.y - y;
        if (Math.hypot(dx, dy) > o.r * 1.75) return;
        laeuft = true; zaehle(1);
        o.vy = -Math.sqrt(2 * ding.schwer * 290);
        o.vx = klemme(o.vx * .3 + dx * 6, -330, 330);
        ton.schuss();
        if (n % 7 === 0) extra = { x: zufall(150, 850), y: zufall(160, 380) };
      },
      schritt(dt) {
        uhr += dt; ansage = Math.max(0, ansage - dt);
        if (!laeuft) return;
        const tempo = 1 + Math.min(n, 60) / 150;
        dt *= tempo;
        o.vy += ding.schwer * dt;
        if (ding.flattert) o.vx += Math.sin(uhr * 5) * 520 * dt;
        o.x += o.vx * dt; o.y += o.vy * dt; o.w += o.vx * dt / 60;
        if (o.x < o.r || o.x > B - o.r) { o.x = klemme(o.x, o.r, B - o.r); o.vx *= -.8; }
        if (o.y < o.r) { o.y = o.r; o.vy = Math.abs(o.vy) * .4; }
        if (extra && Math.hypot(extra.x - o.x, extra.y - o.y) < o.r + 30) { extra = null; zaehle(3); ton.klick(); }
        if (o.y > 600 - o.r) {
          laeuft = false; ton.daneben();
          const neuBest = bestwert('hochhalten', n), was = ding.name;
          spielende(`${n} ${n === 1 ? 'Berührung' : 'Berührungen'}`, neuBest ? 'Neuer Bestwert.' : `${was} am Boden. Dein Bestwert ist ${profil.best.hochhalten}.`, Math.min(60, n), neu);
        }
      },
      male(c) {
        c.fillStyle = '#8fd0ee'; c.fillRect(0, 0, B, H);
        [[150, 120, 1], [620, 80, .8], [850, 190, 1.1]].forEach(([x, y, s], i) => {
          const wx = (x + uhr * 8 * (i + 1)) % 1150 - 75;
          [[0, 0, 30], [32, -12, 36], [68, 0, 28]].forEach(([a, b, r]) => kreis(c, wx + a * s, y + b * s, r * s, '#fff'));
        });
        rasen(c, 560);
        c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(o.x, 606, o.r * klemme(o.y / 600, .3, 1), 9, 0, 0, 7); c.fill();
        plakette(c, kuenstler, 95, 92, 64, '#e2001a', true);
        if (n) schreibe(c, n, 500, 330, 260, 'rgba(255,255,255,.5)', 'center', 800);
        if (extra) { kreis(c, extra.x, extra.y, 30, '#ffd21f'); schreibe(c, '+3', extra.x, extra.y + 2, 30, '#1b1d24'); }
        if (ding.e) {
          c.save(); c.translate(o.x, o.y); c.rotate(ding.flattert ? Math.sin(uhr * 5) * .2 : o.w);
          c.font = `${o.r * 1.9}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(ding.e, 0, 6); c.restore();
        } else ball(c, o.x, o.y, o.r, o.w);
        if (!laeuft && !n) schreibe(c, 'Tipp den Ball an und lass ihn nicht fallen', 500, 480, 30, '#1b1d24');
        if (ansage) schreibe(c, `Jetzt: ${ding.name}`, 500, 90, 56, '#e2001a', 'center', 800);
      },
    });
  },
};
