'use strict';
// Fünf gegen Fünf, Teil 1: Spielregeln und Computergegner, ohne Anzeige. Halle mit Bande: kein Aus, kein Abseits.
// Team 0 spielt nach rechts, Team 1 nach links. Einheiten: Punkte auf der Spielfläche und Sekunden.

const FELD = { x0: 50, x1: 950, y0: 92, y1: 628, tor0: 285, tor1: 435 };
const FELDMITTE = [(FELD.x0 + FELD.x1) / 2, (FELD.y0 + FELD.y1) / 2];
/** Grundordnung für Team 0, als Anteil der Feldlänge und -breite. */
const ORDNUNG = [['T', .025, .5], ['A', .24, .5], ['M', .42, .2], ['M', .42, .8], ['S', .62, .5]];
/** tempo: Lauftempo, plan: Sekunden zwischen Entscheidungen, klau: Zweikampf, streuung: Ungenauigkeit beim Schuss, hand: Torwart. */
const FUENF_STUFEN = {
  leicht: { tempo: .8, plan: .95, klau: .45, streuung: 95, hand: .72 },
  mittel: { tempo: .92, plan: .6, klau: .8, streuung: 62, hand: .9 },
  schwer: { tempo: 1.02, plan: .36, klau: 1.25, streuung: 28, hand: 1.15 },
};
const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const fuenf = {
  /** Die fünf Stärksten: Torwart, Abwehr, zweimal Mittelfeld, Sturm. */
  aufstellung(verein) {
    const frei = [...vereine[verein].spieler].sort((a, b) => b.staerke - a.staerke), st = { plus: {}, talente: {} };
    return ORDNUNG.map(([p]) => { const i = frei.findIndex(s => mgr.heimat(s) === p), s = frei.splice(i, 1)[0]; return { id: s.id, name: s.name, nr: s.nr, werte: mgr.werte(st, s.id) }; });
  },
  /** computer: welche Teams der Computer steuert (zum Ausprobieren auch beide). */
  neu(heim, gast, stufe, dauer = 90, computer = [false, true]) {
    const s = {
      zeit: 0, dauer, halb: 1, tore: [0, 0], phase: 'anstoss', warte: 1.4, letzter: null, vorletzter: null, schuetzen: [], ereignis: null, computer,
      stufen: computer.map(c => c ? FUENF_STUFEN[stufe] : FUENF_STUFEN.mittel),
      ball: { x: 0, y: 0, vx: 0, vy: 0, wer: null, dreh: 0 }, aktiv: null,
      leute: [heim, gast].flatMap((elf, team) => elf.map((sp, i) => ({ ...sp, team, i, platz: ORDNUNG[i][0], x: 0, y: 0, vx: 0, vy: 0, bx: team ? -1 : 1, by: 0, sperre: 0, dash: 0, lahm: 0, schutz: 0, plan: 0, schritt: 0 }))),
    };
    fuenf.anstoss(s, 0);
    return s;
  },
  anstoss(s, team) {
    for (const p of s.leute) {
      const [, u, v] = ORDNUNG[p.i], tiefe = Math.min(u, .4), vorn = p.team === team && p.platz === 'S';
      Object.assign(p, { x: vorn ? FELDMITTE[0] - (team ? -26 : 26) : fuenf.feldX(p.team, tiefe), y: FELD.y0 + v * (FELD.y1 - FELD.y0), vx: 0, vy: 0, bx: p.team ? -1 : 1, by: 0, sperre: 0, dash: 0, lahm: 0, schutz: 0, plan: .7 });
      if (vorn) p.y = FELDMITTE[1];
    }
    Object.assign(s.ball, { x: FELDMITTE[0], y: FELDMITTE[1], vx: 0, vy: 0, wer: null });
    Object.assign(s, { phase: 'anstoss', warte: 1.4, letzter: null, vorletzter: null, aktiv: s.leute[team === 0 ? 4 : 1], anstossTeam: team });
  },
  feldX: (team, u) => team ? FELD.x1 - u * (FELD.x1 - FELD.x0) : FELD.x0 + u * (FELD.x1 - FELD.x0),
  torX: team => team ? FELD.x0 : FELD.x1,                               // Tor, auf das ein Team schießt
  freunde: (s, p) => s.leute.filter(q => q.team === p.team && q !== p),
  gegner: (s, p) => s.leute.filter(q => q.team !== p.team),
  naechster: (liste, ort) => liste.reduce((a, b) => abstand(b, ort) < abstand(a, ort) ? b : a),
  tempo: (s, p) => (132 + (p.werte.tempo - 60) * 1.1) * s.stufen[p.team].tempo * (s.computer[p.team] ? 1 : 1.06),

  // ---------- Ball spielen ----------
  loese(s, p, vx, vy) {
    Object.assign(s.ball, { wer: null, vx, vy, x: klemme(p.x + p.bx * 22, FELD.x0 + 9, FELD.x1 - 9), y: klemme(p.y + p.by * 22, FELD.y0 + 9, FELD.y1 - 9) });
    p.sperre = .38; s.ereignis = 'schuss';
  },
  /** Pass in Richtung (rx, ry); ohne Richtung zum besten freien Mitspieler. */
  passe(s, p, rx = 0, ry = 0) {
    const ziel = fuenf.passZiel(s, p, rx, ry), d = abstand(p, ziel), t = d / 430, zx = klemme(ziel.x + ziel.vx * t, FELD.x0 + 15, FELD.x1 - 15), zy = klemme(ziel.y + ziel.vy * t, FELD.y0 + 15, FELD.y1 - 15);
    const fehler = (95 - p.werte.pass) / 100 * .22 * (Math.random() * 2 - 1), w = Math.atan2(zy - p.y, zx - p.x) + fehler, v = 230 + d * 1.15;
    p.bx = Math.cos(w); p.by = Math.sin(w);
    fuenf.loese(s, p, p.bx * v, p.by * v);
    if (!s.computer[p.team]) s.aktiv = ziel;
    return ziel;
  },
  passZiel(s, p, rx, ry) {
    const feinde = fuenf.gegner(s, p), vor = p.team ? -1 : 1, laenge = Math.hypot(rx, ry);
    const note = q => {
      const d = abstand(p, q) || 1, ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
      // Wie nah steht ein Gegner an der Passlinie?
      const weg = Math.min(...feinde.map(f => { const l = klemme((f.x - p.x) * ux + (f.y - p.y) * uy, 0, d); return Math.hypot(p.x + ux * l - f.x, p.y + uy * l - f.y); }));
      return (laenge ? (ux * rx + uy * ry) / laenge * 260 : ux * vor * 70) + Math.min(weg, 70) * 1.6 - Math.abs(d - 210) * .22 - (q.platz === 'T' ? 170 : 0);
    };
    return fuenf.freunde(s, p).reduce((a, b) => note(b) > note(a) ? b : a);
  },
  /** Schuss aufs Tor: kraft 0 bis 1, ecke -1 (oben) bis 1 (unten). Weit weg und unter Druck wird er ungenau. */
  schiesse(s, p, kraft, ecke) {
    const tx = fuenf.torX(p.team), d = Math.abs(tx - p.x), druck = Math.min(...fuenf.gegner(s, p).map(q => abstand(p, q))) < 45 ? 1.35 : 1;
    const streu = (s.computer[p.team] ? s.stufen[p.team].streuung : 34) * (1.5 - p.werte.schuss / 130) * (.35 + d / 480) * druck * (.8 + kraft * .4);
    const ty = (FELD.tor0 + FELD.tor1) / 2 + ecke * 58 + (Math.random() + Math.random() - 1) * streu, w = Math.atan2(ty - p.y, tx - p.x), v = 430 + kraft * 330 + (p.werte.schuss - 70) * 2;
    p.bx = Math.cos(w); p.by = Math.sin(w);
    fuenf.loese(s, p, p.bx * v, p.by * v);
    s.ball.schuss = p.team;
  },
  graetsche(p) { if (p.lahm <= 0 && p.dash <= 0) { p.dash = .24; p.lahm = .85; } },

  // ---------- Ein Zeitschritt ----------
  /** eingabe: { x, y } vom Joystick, dazu einmalig pass, schuss: { kraft }, graetsche, wechsel. */
  schritt(s, dt, eingabe = { x: 0, y: 0 }) {
    s.ereignis = null;
    if (s.phase === 'ende') return;
    if (s.phase !== 'spiel') {
      s.warte -= dt;
      if (s.phase === 'tor') fuenf.rolle(s, dt);
      if (s.warte > 0) return;
      if (s.phase === 'tor') return fuenf.anstoss(s, s.gegentor);
      if (s.phase === 'halbzeit') { s.halb = 2; s.zeit = 0; return fuenf.anstoss(s, 1); }
      s.phase = 'spiel'; s.ereignis = 'pfiff';
      fuenf.nimm(s, s.leute[s.anstossTeam * 5 + 4]);
    }
    s.zeit += dt;
    if (s.zeit >= s.dauer && !(s.ball.wer === null && s.ball.schuss !== undefined)) {
      Object.assign(s, { phase: s.halb === 1 ? 'halbzeit' : 'ende', warte: 3, ereignis: 'pfiff' });
      return;
    }
    fuenf.waehleAktiv(s, eingabe);
    for (const p of s.leute) {
      for (const k of ['sperre', 'dash', 'lahm', 'schutz', 'plan']) p[k] = Math.max(0, p[k] - dt);
      const ich = p === s.aktiv && !s.computer[p.team] && p.platz !== 'T', z = ich ? fuenf.vonHand(s, p, eingabe) : p.platz === 'T' ? fuenf.torwart(s, p) : fuenf.laufweg(s, p);
      fuenf.bewege(s, p, z, dt);
    }
    fuenf.trenne(s);
    const b = s.ball;
    if (b.wer) {
      fuenf.zweikampf(s, dt);
      if (b.wer && !(b.wer === s.aktiv && !s.computer[b.wer.team] && b.wer.platz !== 'T')) fuenf.entscheide(s, b.wer);
    }
    if (b.wer) {
      const p = b.wer, zx = p.x + p.bx * 20, zy = p.y + p.by * 20;
      b.dreh += Math.hypot(p.vx, p.vy) * dt / 12;
      b.x += (zx - b.x) * Math.min(1, dt * 18); b.y += (zy - b.y) * Math.min(1, dt * 18);
      b.vx = p.vx; b.vy = p.vy;
    } else { fuenf.rolle(s, dt); if (s.phase === 'spiel') fuenf.annehmen(s); }
  },
  waehleAktiv(s, eingabe) {
    if (s.computer[0]) return;
    const feld = s.leute.filter(p => p.team === 0 && p.platz !== 'T'), b = s.ball;
    if (b.wer && b.wer.team === 0) { if (b.wer.platz !== 'T') s.aktiv = b.wer; return; }
    const sort = feld.sort((p, q) => abstand(p, b) - abstand(q, b));
    if (eingabe.wechsel) { s.aktiv = sort.find(p => p !== s.aktiv); s.fest = 1.2; }
    else if (!(s.fest > 0) && b.wer && abstand(s.aktiv, b) > abstand(sort[0], b) + 70) s.aktiv = sort[0];
    s.fest = Math.max(0, (s.fest || 0) - 1 / 60);
  },
  vonHand(s, p, e) {
    if (s.ball.wer === p) {
      if (e.schuss) { const l = Math.hypot(e.x, e.y); fuenf.schiesse(s, p, e.schuss.kraft, l > .25 ? klemme(e.y / l * 1.3, -1, 1) : eins([-.75, .75])); }
      else if (e.pass) fuenf.passe(s, p, e.x, e.y);
    } else if (e.graetsche) fuenf.graetsche(p);
    // Ohne Steuerung läuft er von selbst zum freien Ball, zum Beispiel beim Annehmen eines Passes
    if (!e.x && !e.y && !s.ball.wer) return { ...fuenf.abfangen(s, p), v: 1 };
    return { x: p.x + e.x * 60, y: p.y + e.y * 60, v: Math.min(1, Math.hypot(e.x, e.y)) };
  },
  bewege(s, p, z, dt) {
    const dx = z.x - p.x, dy = z.y - p.y, d = Math.hypot(dx, dy), hat = s.ball.wer === p;
    let v = d < 3 ? 0 : fuenf.tempo(s, p) * (z.v ?? 1) * (hat ? .88 : 1) * Math.min(1, d / 14);
    let ux = d ? dx / d : 0, uy = d ? dy / d : 0;
    if (p.dash > 0) { v = 330; ux = p.bx; uy = p.by; } else if (p.lahm > 0) v *= .4;
    const weich = Math.min(1, dt * (p.dash > 0 ? 30 : 9));
    p.vx += (ux * v - p.vx) * weich; p.vy += (uy * v - p.vy) * weich;
    p.x = klemme(p.x + p.vx * dt, FELD.x0 + 10, FELD.x1 - 10); p.y = klemme(p.y + p.vy * dt, FELD.y0 + 8, FELD.y1 - 4);
    const t = Math.hypot(p.vx, p.vy);
    if (t > 14 && p.dash <= 0) { const w = Math.min(1, dt * 11); p.bx += (p.vx / t - p.bx) * w; p.by += (p.vy / t - p.by) * w; const l = Math.hypot(p.bx, p.by) || 1; p.bx /= l; p.by /= l; }
    p.schritt += t * dt / 11;
  },
  trenne(s) {
    for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) {
      const p = s.leute[i], q = s.leute[j], d = abstand(p, q);
      if (d >= 24 || !d) continue;
      const k = (24 - d) / 2 / d, x = (p.x - q.x) * k, y = (p.y - q.y) * k;
      p.x += x; p.y += y; q.x -= x; q.y -= y;
    }
  },

  // ---------- Ball ohne Besitzer ----------
  rolle(s, dt) {
    const b = s.ball, brems = Math.exp(-.85 * dt);
    b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= brems; b.vy *= brems;
    b.dreh += Math.hypot(b.vx, b.vy) * dt / 12;
    if (Math.hypot(b.vx, b.vy) < 150) delete b.schuss;
    if (b.y < FELD.y0 + 7 || b.y > FELD.y1 - 7) { b.vy *= -.65; b.y = klemme(b.y, FELD.y0 + 7, FELD.y1 - 7); }
    const links = b.x < FELD.x0 + 7, rechts = b.x > FELD.x1 - 7;
    if (s.phase === 'tor') { b.x = klemme(b.x, FELD.x0 - 26, FELD.x1 + 26); b.vx *= .86; b.vy *= .86; b.y = klemme(b.y, FELD.tor0 + 9, FELD.tor1 - 9); return; }
    if (!links && !rechts) return;
    if (b.y > FELD.tor0 + 5 && b.y < FELD.tor1 - 5) { if (b.x < FELD.x0 - 2 || b.x > FELD.x1 + 2) fuenf.tor(s, rechts ? 0 : 1); return; }
    b.vx *= -.65; b.x = klemme(b.x, FELD.x0 + 7, FELD.x1 - 7); delete b.schuss;
  },
  tor(s, team) {
    const w = s.letzter, eigen = !w || w.team !== team, v = s.vorletzter;
    s.tore[team]++;
    s.schuetzen.push({ team, wer: w, eigen, vorlage: !eigen && v && v.team === team && v !== w ? v : null, minute: Math.min(90, Math.ceil(((s.halb - 1) * s.dauer + s.zeit) / s.dauer * 45)) });
    Object.assign(s, { phase: 'tor', warte: 2.6, gegentor: 1 - team, ereignis: 'tor' });
    delete s.ball.schuss;
  },
  nimm(s, p) {
    if (s.letzter !== p) { s.vorletzter = s.letzter; s.letzter = p; }
    Object.assign(s.ball, { wer: p, vx: 0, vy: 0 }); delete s.ball.schuss;
    p.schutz = .45; p.plan = p.platz === 'T' ? .8 : s.stufen[p.team].plan * (.6 + Math.random() * .6);
  },
  annehmen(s) {
    const b = s.ball, v = Math.hypot(b.vx, b.vy);
    for (const p of [...s.leute].sort((a, c) => abstand(a, b) - abstand(c, b))) {
      const d = abstand(p, b), hand = p.platz === 'T' && Math.abs(p.x - fuenf.torX(1 - p.team)) < 130;
      if (d > (hand ? 27 : 20)) return;
      if (p.sperre > 0) continue;
      if (hand && b.schuss !== undefined && b.schuss !== p.team) {
        // Halten: gut gegen schwache Schüsse, schwer aus der Nähe
        const chance = klemme((.97 - Math.max(0, v - 330) / 900) * (.62 + p.werte.halten / 210) * s.stufen[p.team].hand, .1, .95);
        p.sperre = .3;
        if (Math.random() > chance) continue;
        s.ereignis = 'gehalten';
        if (v > 560 && Math.random() < .5) { b.vx *= -.4; b.vy = (Math.random() - .5) * 420; delete b.schuss; return; }
        return fuenf.nimm(s, p);
      }
      // Ein harter Schuss prallt an Feldspielern oft ab
      if (v > 520 && !hand) { p.sperre = .25; if (b.schuss !== p.team && Math.random() < .5) { b.vx *= -.25; b.vy += (Math.random() - .5) * 220; delete b.schuss; } return; }
      return fuenf.nimm(s, p);
    }
  },
  zweikampf(s, dt) {
    const p = s.ball.wer;
    if (p.schutz > 0 || (p.platz === 'T' && Math.abs(p.x - fuenf.torX(1 - p.team)) < 130)) return;
    for (const q of fuenf.gegner(s, p)) {
      if (q.sperre > 0 || q.platz === 'T' || Math.min(abstand(q, s.ball), abstand(q, p)) > (q.dash > 0 ? 27 : 21)) continue;
      const koennen = Math.exp((q.werte.abwehr - p.werte.dribbling) / 45), rate = q.dash > 0 ? 9 : 1.1 * (s.computer[q.team] ? s.stufen[q.team].klau : 1);
      if (Math.random() < rate * koennen * dt) { p.sperre = .7; fuenf.nimm(s, q); q.lahm = 0; s.ereignis = 'geklaut'; return; }
    }
  },

  // ---------- Laufwege ----------
  /** Punkt, an dem ein Spieler den rollenden Ball am schnellsten erreicht. */
  abfangen(s, p) {
    const b = s.ball, v = fuenf.tempo(s, p);
    let x = b.x, y = b.y;
    for (let t = .1; t < 1.8; t += .1) {
      const k = (1 - Math.exp(-.85 * t)) / .85;
      x = klemme(b.x + b.vx * k, FELD.x0 + 8, FELD.x1 - 8); y = klemme(b.y + b.vy * k, FELD.y0 + 8, FELD.y1 - 8);
      if (Math.hypot(x - p.x, y - p.y) < v * t) break;
    }
    return { x, y };
  },
  torwart(s, p) {
    const b = s.ball, x = fuenf.torX(1 - p.team), raus = p.team ? -1 : 1, mitte = FELDMITTE[1];
    if (b.wer === p) return { x: x + raus * 60, y: p.y, v: .5 };
    // Freier, langsamer Ball vor dem Tor: rauslaufen
    if (!b.wer && Math.abs(b.x - x) < 125 && Math.abs(b.y - mitte) < 150 && Math.hypot(b.vx, b.vy) < 230) return { x: b.x, y: b.y };
    let y = mitte + (b.y - mitte) * .42;
    if (b.schuss === 1 - p.team && (x - b.x) * b.vx > 0) y = b.y + b.vy * Math.min(1, Math.abs((x + raus * 20 - b.x) / (b.vx || 1)));
    return { x: x + raus * 20, y: klemme(y, FELD.tor0 - 6, FELD.tor1 + 6), v: b.schuss === 1 - p.team ? .95 + p.werte.halten / 400 : .8 };
  },
  laufweg(s, p) {
    const b = s.ball, vor = p.team ? -1 : 1, unser = b.wer && b.wer.team === p.team, eigenTor = { x: fuenf.torX(1 - p.team), y: FELDMITTE[1] };
    const feld = s.leute.filter(q => q.team === p.team && q.platz !== 'T'), reihe = [...feld].sort((q, r) => abstand(q, b) - abstand(r, b));
    if (b.wer === p) return fuenf.dribbeln(s, p);
    if (!b.wer) { if (reihe[0] === p || (reihe[1] === p && reihe[0] === s.aktiv && !s.computer[p.team])) return fuenf.abfangen(s, p); }
    else if (!unser) {
      // Der Nächste geht drauf; beim Kind hilft ein Mitspieler nur mit halbem Tempo
      const presser = s.computer[p.team] ? reihe[0] : reihe.find(q => q !== s.aktiv);
      if (p === presser) {
        const halb = !s.computer[p.team];
        if (!halb && abstand(p, b) < 42 && p.lahm <= 0 && Math.random() < .012 * s.stufen[p.team].klau) { const d = abstand(p, b) || 1; p.bx = (b.x - p.x) / d; p.by = (b.y - p.y) / d; fuenf.graetsche(p); }
        return halb ? { x: b.x + (eigenTor.x - b.x) * .22, y: b.y + (eigenTor.y - b.y) * .22, v: .9 } : { x: b.x + vor * -6, y: b.y };
      }
    }
    // Sonst: Grundordnung, die mit dem Ball mitwandert
    const [, u, v] = ORDNUNG[p.i], anteil = Math.abs(b.x - eigenTor.x) / (FELD.x1 - FELD.x0);
    let x = klemme(u + (anteil - .5) * .62 + (unser ? .1 : -.08), .08, .9), y = FELD.y0 + v * (FELD.y1 - FELD.y0);
    y += (b.y - y) * (unser ? .12 : .34);
    const ziel = { x: fuenf.feldX(p.team, x), y, v: .9 };
    if (unser) {                                                        // Freilaufen: weg vom nächsten Gegner
      const g = fuenf.naechster(fuenf.gegner(s, p), ziel), d = abstand(g, ziel);
      if (d < 75) { ziel.y += (ziel.y >= g.y ? 1 : -1) * (75 - d); ziel.x += vor * 14; }
      ziel.y = klemme(ziel.y, FELD.y0 + 26, FELD.y1 - 26);
    } else if (p.platz !== 'S') {                                       // Decken: zwischen Gegner und eigenem Tor
      const g = fuenf.naechster(fuenf.gegner(s, p).filter(q => q.platz !== 'T' && q !== b.wer), ziel);
      ziel.x += (g.x + (eigenTor.x - g.x) * .16 - ziel.x) * .55; ziel.y += (g.y + (eigenTor.y - g.y) * .16 - ziel.y) * .55;
    }
    return ziel;
  },
  dribbeln(s, p) {
    const tx = fuenf.torX(p.team), dx = tx - p.x, dy = FELDMITTE[1] - p.y, d = Math.hypot(dx, dy) || 1, g = fuenf.naechster(fuenf.gegner(s, p), p), nah = abstand(g, p);
    let x = dx / d, y = dy / d;
    if (nah < 95) { const a = (95 - nah) / 95 * 1.5, seite = (g.x - p.x) * y - (g.y - p.y) * x > 0 ? 1 : -1; x += -y * -seite * a; y += dx / d * -seite * a; }
    return { x: p.x + x * 60, y: klemme(p.y + y * 60, FELD.y0 + 16, FELD.y1 - 16) };
  },
  /** Der Computer am Ball: schießen, passen oder weiterlaufen. */
  entscheide(s, p) {
    if (p.plan > 0) return;
    p.plan = s.stufen[p.team].plan * (.7 + Math.random() * .6);
    if (p.platz === 'T') return void fuenf.passe(s, p);
    const d = Math.hypot(fuenf.torX(p.team) - p.x, FELDMITTE[1] - p.y), nah = Math.min(...fuenf.gegner(s, p).map(q => abstand(q, p)));
    if (d < 300 && Math.random() < (d < 170 ? .85 : d < 240 ? .5 : .18)) {
      const tw = s.leute.find(q => q.team !== p.team && q.platz === 'T');
      return fuenf.schiesse(s, p, .35 + Math.random() * .5, tw.y > FELDMITTE[1] ? -.7 : .7);
    }
    if (nah < 55 ? Math.random() < .7 : Math.random() < .16) fuenf.passe(s, p);
  },
};
