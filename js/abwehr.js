'use strict';
// Abwehrschlacht: Tower Defense. Gegnerische Stürmer laufen aufs Tor zu, du stellst Leute in den Weg.

spiele.abwehr = {
  titel: 'Abwehrschlacht', von: 'spielen',
  kurz: () => profil.best.abwehr ? `Bis Welle ${profil.best.abwehr}` : '',
  start(buehne) {
    const F = 50, SPALTEN = 20, ZEILEN = 11, LEISTE = 552;
    // Laufwege als Eckpunkte in Feldern
    const WEGE = [
      [[-1, 2], [4, 2], [4, 8], [9, 8], [9, 3], [14, 3], [14, 7], [20, 7]],
      [[-1, 5], [3, 5], [3, 1], [8, 1], [8, 9], [13, 9], [13, 4], [20, 4]],
      [[-1, 9], [6, 9], [6, 5], [2, 5], [2, 1], [11, 1], [11, 7], [16, 7], [16, 4], [20, 4]],
    ];
    const TUERME = {
      schuetze: { name: 'Verteidiger', text: 'schießt schnell', preis: 50, weite: 130, takt: .55, schaden: 10, farbe: '#e2001a' },
      kanone: { name: 'Ballmaschine', text: 'trifft Gruppen', preis: 90, weite: 150, takt: 1.5, schaden: 22, flaeche: 62, farbe: '#ffb000' },
      kurve: { name: 'Fankurve', text: 'bremst alle', preis: 70, weite: 115, takt: .4, schaden: 2, bremse: .5, farbe: '#fff' },
      libero: { name: 'Libero', text: 'weit und hart', preis: 130, weite: 260, takt: 1.7, schaden: 60, farbe: '#1b1d24' },
    };
    let leute, weg, sperre, tuerme, gegner, schuesse, funken, geld, leben, welle, rest, takt, wahl, markiert, schnell, uhr;

    function neu() {
      leute = { schuetze: vfbElf('A'), libero: vfbElf('M') };
      weg = eins(WEGE); sperre = new Set(); tuerme = []; gegner = []; schuesse = []; funken = [];
      geld = 160; leben = 10; welle = 0; rest = []; takt = 0; wahl = 'schuetze'; markiert = null; schnell = false; uhr = 0;
      for (let i = 1; i < weg.length; i++) {
        let [x, y] = weg[i - 1]; const [zx, zy] = weg[i];
        while (x !== zx || y !== zy) { sperre.add(x + ',' + y); x += Math.sign(zx - x); y += Math.sign(zy - y); }
        sperre.add(zx + ',' + zy);
      }
    }
    const mitte = ([x, y]) => [x * F + F / 2, y * F + F / 2];
    const stufe = t => ({ ...TUERME[t.art], schaden: TUERME[t.art].schaden * 1.75 ** (t.stufe - 1), weite: TUERME[t.art].weite * (1 + (t.stufe - 1) * .1) });
    const aufwerten = t => Math.round(TUERME[t.art].preis * .8 * t.stufe);
    const erloes = t => Math.round(t.wert * .6);

    function starteWelle() {
      welle++;
      const verein = GEGNER[(welle * 5) % GEGNER.length], hp = 30 * 1.27 ** (welle - 1), n = 6 + Math.floor(welle * 1.2);
      rest = Array.from({ length: n }, (_, i) => {
        const flink = welle > 2 && i % 4 === 3;
        return { hp: flink ? hp * .55 : hp, tempo: flink ? 105 : 62, gross: flink ? 32 : 40, lohn: 6, verein };
      });
      if (welle % 5 === 0) rest.push({ hp: hp * 9, tempo: 40, gross: 64, lohn: 60, boss: true, verein });
      ton.pfiff();
    }
    function schiesse(t, s, ziel) {
      if (s.bremse) {
        gegner.forEach(g => { if (Math.hypot(g.x - t.x, g.y - t.y) < s.weite) { g.kalt = .6; g.hp -= s.schaden; } });
        t.welle = 1;
      } else { schuesse.push({ x: t.x, y: t.y, ziel, s }); }
      t.warte = s.takt;
    }
    function schritt(dt) {
      uhr += dt;
      if (rest.length && (takt -= dt) <= 0) {
        const g = rest.shift(), [x, y] = mitte(weg[0]);
        gegner.push({ ...g, x, y, ecke: 1, voll: g.hp, lauf: 0, kalt: 0 });
        takt = g.boss ? 1.5 : .75;
      }
      for (const g of gegner) {
        let strecke = g.tempo * (g.kalt > 0 ? .5 : 1) * dt;
        g.kalt -= dt; g.lauf += strecke;
        while (strecke > 0 && g.ecke < weg.length) {
          const [zx, zy] = mitte(weg[g.ecke]), d = Math.hypot(zx - g.x, zy - g.y);
          if (d <= strecke) { g.x = zx; g.y = zy; g.ecke++; strecke -= d; } else { g.x += (zx - g.x) / d * strecke; g.y += (zy - g.y) / d * strecke; strecke = 0; }
        }
        if (g.ecke >= weg.length) { g.drin = true; leben -= g.boss ? 3 : 1; ton.daneben(); }
      }
      for (const t of tuerme) {
        t.warte -= dt; t.welle = Math.max(0, (t.welle || 0) - dt * 2.5);
        if (t.warte > 0) continue;
        const s = stufe(t);
        let ziel = null;
        for (const g of gegner) if (!g.drin && Math.hypot(g.x - t.x, g.y - t.y) < s.weite && (!ziel || g.lauf > ziel.lauf)) ziel = g;
        if (ziel) schiesse(t, s, ziel);
      }
      for (const b of schuesse) {
        const d = Math.hypot(b.ziel.x - b.x, b.ziel.y - b.y), weit = 520 * dt;
        if (d > weit) { b.x += (b.ziel.x - b.x) / d * weit; b.y += (b.ziel.y - b.y) / d * weit; continue; }
        b.weg = true;
        const getroffen = b.s.flaeche ? gegner.filter(g => Math.hypot(g.x - b.ziel.x, g.y - b.ziel.y) < b.s.flaeche) : [b.ziel];
        getroffen.forEach(g => g.hp -= b.s.schaden);
        funken.push({ x: b.ziel.x, y: b.ziel.y, t: .25, r: b.s.flaeche || 16 });
      }
      for (const g of gegner) if (g.hp <= 0 && !g.drin) { g.weg = true; geld += g.lohn; funken.push({ x: g.x, y: g.y - 24, t: .7, text: '+' + g.lohn }); }
      funken.forEach(f => f.t -= dt);
      const warKampf = gegner.length;
      gegner = gegner.filter(g => !g.weg && !g.drin); schuesse = schuesse.filter(b => !b.weg); funken = funken.filter(f => f.t > 0);
      if (warKampf && !gegner.length && !rest.length && leben > 0) { geld += 18 + welle * 2; bestwert('abwehr', welle); }
      if (leben <= 0) {
        const geschafft = welle - 1;
        spielende('Zu viele Gegentore', `Du hast ${geschafft} ${geschafft === 1 ? 'Welle' : 'Wellen'} abgewehrt. Dein Bestwert ist ${profil.best.abwehr || 0}.`, 5 + geschafft * 7, neu);
        gegner = []; rest = []; leben = 0;
      }
    }

    // Knöpfe unten: [x, breite, zeichnen, tun]
    function knoepfe() {
      const l = [];
      if (markiert) {
        const t = markiert, k = aufwerten(t);
        l.push([10, 250, t.stufe < 4 ? `Verstärken: ${k}` : 'Höchste Stufe', () => { if (t.stufe < 4 && geld >= k) { geld -= k; t.wert += k; t.stufe++; ton.klick(); } }, t.stufe < 4 && geld >= k]);
        l.push([270, 220, `Verkaufen: +${erloes(t)}`, () => { geld += erloes(t); tuerme = tuerme.filter(x => x !== t); markiert = null; }, true]);
        l.push([500, 170, 'Fertig', () => { markiert = null; }, true]);
      } else Object.entries(TUERME).forEach(([art, t], i) => l.push([10 + i * 168, 160, art, () => { wahl = art; }, geld >= t.preis]));
      const pause = !rest.length && !gegner.length;
      l.push([690, 90, schnell ? '2x' : '1x', () => { schnell = !schnell; }, true]);
      l.push([790, 200, pause ? `Welle ${welle + 1}` : `Welle ${welle} läuft`, () => { if (pause) starteWelle(); }, pause]);
      return l;
    }
    neu();

    function baue(fx, fy, art) {
      const t = TUERME[art];
      if (geld < t.preis || sperre.has(fx + ',' + fy) || tuerme.some(a => a.fx === fx && a.fy === fy)) return false;
      const [x, y] = mitte([fx, fy]);
      tuerme.push({ wer: leute[art] && leute[art][tuerme.filter(a => a.art === art).length % leute[art].length], fx, fy, x, y, art, stufe: 1, wert: t.preis, warte: 0 });
      geld -= t.preis; ton.schuss();
      return true;
    }
    return leinwand(buehne, {
      runter(x, y) {
        if (y > LEISTE) { const k = knoepfe().find(([kx, b]) => x >= kx && x <= kx + b); if (k) k[3](); return; }
        const fx = Math.floor(x / F), fy = Math.floor(y / F), da = tuerme.find(t => t.fx === fx && t.fy === fy);
        if (da) markiert = da; else if (markiert) markiert = null; else baue(fx, fy, wahl);
      },
      schritt(dt) { schritt(dt); if (schnell && leben > 0) schritt(dt); },
      male(c) {
        for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#2f8a4e' : '#2a7f47'; c.fillRect(i * 100, 0, 100, 550); }
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(500, 0); c.lineTo(500, 550); c.stroke(); c.beginPath(); c.arc(500, 275, 80, 0, 7); c.stroke();
        strich(c, weg.map(mitte), 46, '#c9a36b'); strich(c, weg.map(mitte), 38, '#dcb980');
        const [tx, ty] = mitte(weg[weg.length - 1]);
        c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(tx - 62, ty - 58, 40, 116); strich(c, [[tx - 25, ty - 58], [tx - 66, ty - 58], [tx - 66, ty + 58], [tx - 25, ty + 58]], 7, '#fff');
        if (!markiert && geld >= TUERME[wahl].preis && !gegner.length) { c.fillStyle = 'rgba(255,255,255,.13)'; for (let x = 0; x < SPALTEN; x++) for (let y = 0; y < ZEILEN; y++) if (!sperre.has(x + ',' + y) && !tuerme.some(t => t.fx === x && t.fy === y)) c.fillRect(x * F + 3, y * F + 3, F - 6, F - 6); }
        if (markiert) { c.beginPath(); c.arc(markiert.x, markiert.y, stufe(markiert).weite, 0, 7); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); }
        tuerme.forEach(t => {
          turm(c, t.art, t.x, t.y, t.wer);
          for (let i = 0; i < t.stufe - 1; i++) kreis(c, t.x - 12 + i * 12, t.y + 23, 4, '#ffd21f');
          if (t.welle) { c.beginPath(); c.arc(t.x, t.y, stufe(t).weite * (1 - t.welle * .7), 0, 7); c.lineWidth = 4; c.strokeStyle = `rgba(255,255,255,${t.welle * .6})`; c.stroke(); }
        });
        gegner.forEach(g => {
          figur(c, g.x, g.y + g.gross * .35, g.gross, { ...g.verein, schritt: g.lauf / 6 });
          const b = g.gross * .9; c.fillStyle = '#1b1d24'; c.fillRect(g.x - b / 2, g.y - g.gross * .75, b, 5);
          c.fillStyle = g.kalt > 0 ? '#7fd0ff' : '#3fd06b'; c.fillRect(g.x - b / 2, g.y - g.gross * .75, b * Math.max(0, g.hp / g.voll), 5);
        });
        schuesse.forEach(b => ball(c, b.x, b.y, b.s.flaeche ? 10 : 7, uhr * 10));
        funken.forEach(f => { if (f.text) schreibe(c, f.text, f.x, f.y - (0.7 - f.t) * 30, 20, '#ffd21f'); else { c.beginPath(); c.arc(f.x, f.y, f.r * (1 - f.t * 2), 0, 7); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); } });
        c.fillStyle = '#1b1d24'; c.fillRect(0, 550, B, 100);
        knoepfe().forEach(([x, b, was, , an]) => {
          const t = TUERME[was];
          c.fillStyle = t && wahl === was ? '#e2001a' : '#3a3e4a'; c.fillRect(x, 560, b, 80);
          c.globalAlpha = an ? 1 : .45;
          if (t) { turm(c, was, x + 28, 600, leute[was] && leute[was][0]); schreibe(c, t.name, x + 52, 581, 16, '#fff', 'left'); schreibe(c, t.text, x + 56, 601, 15, '#cfd4dc', 'left', 500); schreibe(c, t.preis, x + 56, 623, 21, '#ffd21f', 'left'); }
          else schreibe(c, was, x + b / 2, 600, 23, x === 790 && an ? '#ffd21f' : '#fff');
          c.globalAlpha = 1;
        });
        $('info').textContent = `${geld} Taler, noch ${Math.max(0, leben)} Gegentore erlaubt`;
      },
    });
    function turm(c, art, x, y, wer) {
      if (wer) return plakette(c, wer, x, y, 20, TUERME[art].farbe);
      kreis(c, x, y, 21, 'rgba(0,0,0,.25)');
      if (art === 'kanone') { kreis(c, x, y + 4, 17, '#ffb000'); strich(c, [[x, y + 2], [x + 14, y - 14]], 14, '#1b1d24'); ball(c, x - 5, y + 7, 7); }
      else { [['#e2001a', -11], ['#fff', 0], ['#e2001a', 11]].forEach(([f, d]) => { c.fillStyle = f; c.fillRect(x + d - 6, y - 4, 11, 20); kreis(c, x + d, y - 9, 6, HAUT); }); strich(c, [[x - 16, y - 20], [x + 16, y - 20]], 6, '#e2001a'); }
    }
  },
};
