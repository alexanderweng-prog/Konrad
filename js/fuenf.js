'use strict';
// Fünf gegen Fünf, Teil 2: Teamwahl, Steuerung mit Daumen (oder Tastatur) und Anzeige

spiele.fuenf = {
  titel: 'Fünf gegen Fünf', von: 'spielen',
  kurz: () => { const w = speicher.lies('fuenf', {}).siege; return w ? `${w} ${w === 1 ? 'Sieg' : 'Siege'}` : ''; },
  start(buehne) {
    const wahl = { heim: 'vfb', gast: 'fcb', stufe: 'leicht', dauer: 90, siege: 0, ...speicher.lies('fuenf', {}) };
    let stopp = null, tasten = null;

    // ---------- Teamwahl ----------
    function menue() {
      const auswahl = k => `<select data-team="${k}" aria-label="${k === 'heim' ? 'Dein Team' : 'Gegner'}">${zurWahl().map(v => `<option value="${v.id}" ${v.id === wahl[k] ? 'selected' : ''}>${sicher(v.name)}</option>`).join('')}</select>`;
      const seite = (k, titel) => { const v = vereine[wahl[k]], elf = fuenf.aufstellung(v.id); return `<div><h2>${titel}</h2>${auswahl(k)}<div class="duellteam">${logo(v)}<div><b>${sicher(v.name)}</b><small>${elf.map(s => sicher(nachname(s))).join(', ')}</small></div></div></div>`; };
      const knoepfe = (k, liste) => `<div class="wahl">${liste.map(([w, n]) => `<button data-${k}="${w}" class="${String(wahl[k]) === String(w) ? 'an' : ''}">${n}</button>`).join('')}</div>`;
      $('info').textContent = '';
      buehne.innerHTML = `<div class="seite duell"><div class="zwei">${seite('heim', 'Dein Team')}${seite('gast', 'Gegner')}</div>
        <div class="zwei"><div><h3>Wie schwer?</h3>${knoepfe('stufe', [['leicht', 'Leicht'], ['mittel', 'Mittel'], ['schwer', 'Schwer']])}</div><div><h3>Wie lang ist eine Halbzeit?</h3>${knoepfe('dauer', [[60, '1 Minute'], [90, '1½ Minuten'], [150, '2½ Minuten']])}</div></div>
        <div class="knoepfe"><button class="k rot" data-tun="los">Anpfiff</button></div>
        <p class="leise">Linker Daumen: laufen. Rechter Daumen: passen und schießen. Du spielst immer nach rechts.</p></div>`;
      buehne.onchange = e => { const k = e.target.dataset.team; if (k) { wahl[k] = e.target.value; speicher.schreib('fuenf', wahl); menue(); } };
      buehne.onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        ton.klick();
        if (b.dataset.tun) return anpfiff();
        if (b.dataset.stufe) wahl.stufe = b.dataset.stufe; else if (b.dataset.dauer) wahl.dauer = +b.dataset.dauer; else return;
        speicher.schreib('fuenf', wahl); menue();
      };
    }

    // ---------- Spiel ----------
    /** Farben beider Teams; sind sie zu ähnlich, spielt der Gegner in seiner Zweitfarbe. */
    function trikots() {
      const rgb = f => [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16)), fern = (a, b) => Math.hypot(...rgb(a).map((x, i) => x - rgb(b)[i]));
      const [h, g] = [vereine[wahl.heim].farben, vereine[wahl.gast].farben], heim = { trikot: h[0], ring: h[1], hose: h[0] };
      const f = [g[0], g[1], '#1b1d24', '#ffffff', '#ffd21f'].find(x => fern(x, h[0]) > 150), z = f === g[0] ? g[1] : g[0];
      return [heim, { trikot: f, ring: fern(z, f) > 60 ? z : istDunkel(f) ? '#ffffff' : '#1b1d24', hose: f }];
    }
    function anpfiff() {
      buehne.onclick = buehne.onchange = null;
      buehne.innerHTML = '';
      const s = fuenf.neu(fuenf.aufstellung(wahl.heim), fuenf.aufstellung(wahl.gast), wahl.stufe, wahl.dauer), farben = trikots(), namen = [wahl.heim, wahl.gast].map(id => vereine[id].name);
      const KNOPF = { a: [905, 545, 56], b: [778, 585, 48] };             // a: Schuss oder Grätsche, b: Pass oder Wechsel
      const stick = { id: null, x: 150, y: 520, dx: 0, dy: 0 }, druck = { a: null, b: null, seit: 0 }, tip = {}, gedrueckt = new Set();
      let rest = 0, uhr = 0, fertig = false;
      const amBall = () => s.ball.wer && s.ball.wer === s.aktiv;
      const runterKnopf = k => { if (k === 'a') { druck.seit = uhr; if (!amBall()) tip.graetsche = true; else druck.zielt = true; } else tip[amBall() ? 'pass' : 'wechsel'] = true; };
      const hochKnopf = k => { if (k === 'a' && druck.zielt) { if (amBall()) tip.schuss = { kraft: kraft() }; druck.zielt = false; } };
      const kraft = () => klemme((uhr - druck.seit) / .7, .15, 1);
      const eingabe = () => {
        const t = k => +k.some(x => gedrueckt.has(x)), tx = t(['ArrowRight', 'd']) - t(['ArrowLeft', 'a']), ty = t(['ArrowDown', 's']) - t(['ArrowUp', 'w']), tl = Math.hypot(tx, ty);
        const e = { x: tl ? tx / tl : stick.dx, y: tl ? ty / tl : stick.dy, ...tip };
        for (const k in tip) delete tip[k];
        return e;
      };
      const taste = e => {
        const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, knopf = { ' ': 'a', x: 'b', Enter: 'b' }[k], runter = e.type === 'keydown';
        if (!knopf && !/^(Arrow|[wasd]$)/.test(k)) return;
        e.preventDefault();
        if (runter && gedrueckt.has(k)) return;
        runter ? gedrueckt.add(k) : gedrueckt.delete(k);
        if (knopf) runter ? runterKnopf(knopf) : hochKnopf(knopf);
      };
      window.addEventListener('keydown', taste); window.addEventListener('keyup', taste);
      tasten = () => { window.removeEventListener('keydown', taste); window.removeEventListener('keyup', taste); };

      const melden = { schuss: ton.schuss, pfiff: ton.pfiff, gehalten: ton.klick, geklaut: ton.klick };
      const ende = () => {
        const [a, b] = s.tore, muenzen = a > b ? { leicht: 15, mittel: 22, schwer: 30 }[wahl.stufe] : a === b ? 10 : 5;
        if (a > b) { wahl.siege++; speicher.schreib('fuenf', wahl); }
        const liste = s.schuetzen.map(t => `${t.minute}. ${t.eigen ? 'Eigentor' : sicher(t.wer.name)} (${sicher(namen[t.team])})`).join('<br>');
        spielende(`${a > b ? 'Gewonnen!' : a === b ? 'Unentschieden' : 'Verloren'} ${a}:${b}`, liste || 'Keine Tore in diesem Spiel.', muenzen, () => { beende(); anpfiff(); }, 'Noch ein Spiel');
        const andere = document.createElement('button');
        andere.className = 'k'; andere.textContent = 'Andere Teams'; andere.onclick = () => { $('dialog').hidden = true; beende(); menue(); };
        $('dialogbox').lastChild.insertBefore(andere, $('dialogbox').lastChild.lastChild);
      };

      stopp = leinwand(buehne, {
        schritt(dt) {
          uhr += dt; rest += dt;
          for (; rest >= 1 / 60; rest -= 1 / 60) {
            fuenf.schritt(s, 1 / 60, eingabe());
            if (s.ereignis === 'tor') s.gegentor === 1 ? ton.tor() : ton.daneben(); else if (melden[s.ereignis]) melden[s.ereignis]();
          }
          if (s.phase === 'ende' && (s.warte -= dt) < 1 && !fertig) { fertig = true; ende(); }
        },
        runter(x, y, id) {
          const k = Object.keys(KNOPF).find(n => Math.hypot(x - KNOPF[n][0], y - KNOPF[n][1]) < KNOPF[n][2] + 16);
          if (k) { druck[k] = id; runterKnopf(k); }
          else if (x < 560 && stick.id === null) Object.assign(stick, { id, x: klemme(x, 80, 500), y: klemme(y, 160, 570), dx: 0, dy: 0 });
        },
        zieh(x, y, id) {
          if (stick.id !== id || id === undefined) return;
          const dx = x - stick.x, dy = y - stick.y, l = Math.hypot(dx, dy);
          if (l < 10) { stick.dx = stick.dy = 0; return; }
          const m = Math.min(1, l / 48);
          stick.dx = dx / l * m; stick.dy = dy / l * m;
        },
        hoch(x, y, id) {
          if (stick.id === id) Object.assign(stick, { id: null, dx: 0, dy: 0 });
          for (const k of ['a', 'b']) if (druck[k] === id) { druck[k] = null; hochKnopf(k); }
        },
        male(c) { feld(c); s.leute.concat(s.ball).sort((p, q) => p.y - q.y).forEach(p => p === s.ball ? ball(c, p.x, p.y - 7, 8.5, p.dreh) : mensch(c, p)); vordertor(c); anzeige(c); steuerung(c); },
      });

      // ---------- Zeichnen ----------
      function feld(c) {
        c.fillStyle = '#17452a'; c.fillRect(0, 0, B, H);
        const { x0, x1, y0, y1, tor0, tor1 } = FELD, b = (x1 - x0) / 10;
        for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#2f8a4e' : '#2a7f47'; c.fillRect(x0 + i * b, y0, b, y1 - y0); }
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
        c.strokeRect(x0, y0, x1 - x0, y1 - y0);
        c.beginPath(); c.moveTo(500, y0); c.lineTo(500, y1); c.moveTo(565, 360); c.arc(500, 360, 65, 0, 7); c.stroke();
        for (const [x, w] of [[x0, -1.5708], [x1, 1.5708]]) { c.beginPath(); c.arc(x, 360, 130, w, w + 3.1416); c.stroke(); }
        for (const x of [x0 - 34, x1]) { c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x, tor0, 34, tor1 - tor0); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.beginPath(); for (let y = tor0; y <= tor1; y += 12) { c.moveTo(x, y); c.lineTo(x + 34, y); } for (let i = 0; i <= 34; i += 11) { c.moveTo(x + i, tor0); c.lineTo(x + i, tor1); } c.stroke(); }
      }
      function vordertor(c) { const { x0, x1, tor0, tor1 } = FELD; for (const [x, a] of [[x0, -34], [x1, 34]]) strich(c, [[x, tor0], [x + a, tor0], [x + a, tor1], [x, tor1]], 5, '#fff'); }
      function mensch(c, p) {
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(p.x, p.y, 15, 6, 0, 0, 7); c.fill();
        if (p === s.aktiv) {
          c.strokeStyle = '#ffd21f'; c.lineWidth = 4; c.beginPath(); c.ellipse(p.x, p.y, 21, 10, 0, 0, 7); c.stroke();
          strich(c, [[p.x - 8, p.y - 76], [p.x, p.y - 67], [p.x + 8, p.y - 76]], 5, '#ffd21f');
        }
        const kleid = p.platz === 'T' ? { trikot: p.team ? '#ff8a00' : '#7a3fc0', hose: '#1b1d24', handschuh: true } : { ...farben[p.team], hinten: p.by < -.55, nr: p.nr };
        figur(c, p.x, p.y + 2, 60, { ...kleid, haut: VFB.haut, haar: VFB.haar, schritt: Math.hypot(p.vx, p.vy) > 12 ? p.schritt : 0, dreh: p.dash > 0 ? p.bx * .8 : 0, arme: s.phase === 'tor' && s.gegentor !== p.team ? 'hoch' : '' });
      }
      function anzeige(c) {
        c.fillStyle = '#1b1d24'; c.fillRect(0, 0, B, 66);
        c.font = `700 28px ${SCHRIFT}`;
        namen.forEach((n, i) => { const x = i ? 580 : 420; c.fillStyle = farben[i].trikot; c.fillRect(i ? x : x - 12, 18, 12, 30); schreibe(c, n, i ? x + 24 : x - 24, 34, 28, '#fff', i ? 'left' : 'right'); });
        schreibe(c, `${s.tore[0]}:${s.tore[1]}`, 500, 35, 48, '#ffd21f', 'center', 800);
        const t = Math.max(0, Math.ceil(s.dauer - s.zeit));
        schreibe(c, `${s.halb}. Halbzeit`, 24, 34, 21, '#cfd4dc', 'left'); schreibe(c, `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, 976, 34, 30, '#fff', 'right');
        const w = s.ball.wer;
        if (w && s.phase === 'spiel') schreibe(c, nachname(w), 500, 80, 19, '#fff');
        const t0 = s.schuetzen[s.schuetzen.length - 1];
        const text = s.phase === 'tor' ? ['TOR!', t0.eigen ? 'Eigentor' : `${t0.wer.name}${t0.vorlage ? `, Vorlage: ${nachname(t0.vorlage)}` : ''}`] : s.phase === 'halbzeit' ? ['Halbzeit', 'Gleich geht es weiter'] : s.phase === 'ende' ? ['Abpfiff', ''] : s.phase === 'anstoss' && s.halb === 1 && !s.zeit ? ['Anstoß', 'Du spielst nach rechts'] : null;
        if (!text) return;
        c.fillStyle = 'rgba(27,29,36,.82)'; c.fillRect(0, 100, B, 130);
        schreibe(c, text[0], 500, text[1] ? 144 : 165, 70, '#ffd21f', 'center', 800); if (text[1]) schreibe(c, text[1], 500, 202, 29);
      }
      function steuerung(c) {
        c.save(); c.globalAlpha = stick.id === null ? .4 : .7;
        kreis(c, stick.x, stick.y, 62, 'rgba(27,29,36,.55)'); kreis(c, stick.x + stick.dx * 42, stick.y + stick.dy * 42, 28, '#fff');
        const hat = amBall(), unser = s.ball.wer && s.ball.wer.team === 0;
        for (const [k, text, farbe] of [['a', hat || unser ? 'Schuss' : 'Grätsche', '#e2001a'], ['b', hat || unser ? 'Pass' : 'Wechsel', '#1c4fb7']]) {
          const [x, y, r] = KNOPF[k];
          c.globalAlpha = druck[k] === null ? .72 : .95;
          kreis(c, x, y, r, farbe); schreibe(c, text, x, y, text.length > 6 ? 21 : 26, '#fff');
        }
        if (druck.zielt) { const [x, y, r] = KNOPF.a; c.globalAlpha = 1; c.beginPath(); c.arc(x, y, r + 7, -1.571, -1.571 + kraft() * 6.283); c.lineWidth = 9; c.strokeStyle = '#ffd21f'; c.stroke(); }
        c.restore();
      }
    }
    function beende() { if (stopp) stopp(); if (tasten) tasten(); stopp = tasten = null; }
    menue();
    return () => { beende(); buehne.onclick = buehne.onchange = null; };
  },
};
