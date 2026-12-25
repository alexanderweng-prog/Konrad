'use strict';
// Elfmeterschiessen als Pokalturnier: abwechselnd schiessen und halten

spiele.elfmeter = {
  titel: 'Elfmeterpokal', von: 'spielen',
  kurz: () => profil.best.elfmeter ? `${profil.best.elfmeter} Siege in Folge` : '',
  start(buehne) {
    const TOR = { l: 190, r: 810, o: 130, u: 405 }, PUNKT = [500, 575];
    const RUNDEN = ['Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'];
    const BANNER = ['Auf gehts, VfB', 'Cannstatter Kurve', 'Weiß und Rot', 'Seit 1893'];
    let runde = 0, gegnerListe = mische(GEGNER), gegner, wir, die, phase, uhr, ziel, ring, keeper, flug, meldung, ecken = [], schuetzen, tormann, gegnerTor, gegnerSchuetzen, stopp = null;

    const neueRunde = () => {
      gegner = gegnerListe[runde % gegnerListe.length];
      gegnerTor = gegner.verein.spieler.find(s => s.pos === 'T' && s.nr === 1) || gegner.verein.spieler.find(s => s.pos === 'T');
      gegnerSchuetzen = mische(gegner.verein.spieler.filter(s => 'MS'.includes(s.pos)));
      wir = []; die = [];
      bereit('schiessen');
    };
    const bereit = p => {
      phase = p; uhr = 0; ziel = null; flug = null; meldung = '';
      keeper = { x: 500, y: 405, dreh: 0, nach: null };
      $('info').textContent = RUNDEN[runde] || `Bonusrunde ${runde - 3}`;
      if (p === 'halten') flug = { z: [zufall(TOR.l + 45, TOR.r - 45), zufall(TOR.o + 45, TOR.u - 30)], bogen: zufall(-130, 130), t: -zufall(1, 1.8), dauer: Math.max(.62, .95 - runde * .08) };
    };
    const summe = l => l.filter(Boolean).length;

    function schiessen() {
      const w = zufall(0, 6.28), weit = Math.sqrt(Math.random()) * ring;
      const z = [ziel[0] + Math.cos(w) * weit, ziel[1] + Math.sin(w) * weit];
      // Der Torwart merkt sich, wohin zuletzt geschossen wurde
      const tipp = ecken.length > 1 && Math.random() < .25 + runde * .07 ? eins(ecken) : [zufall(TOR.l + 80, TOR.r - 80), zufall(TOR.o + 60, TOR.u - 40)];
      ecken = [...ecken, z].slice(-4);
      keeper.nach = tipp;
      flug = { z, bogen: 0, t: 0, dauer: .5 };
      phase = 'flug'; ton.schuss();
    }
    function ergebnisSchuss() {
      const [x, y] = flug.z, R = 14;
      const drin = x > TOR.l + R && x < TOR.r - R && y > TOR.o + R && y < TOR.u;
      const amRahmen = !drin && x > TOR.l - R && x < TOR.r + R && y > TOR.o - R && y < TOR.u + 25;
      const gehalten = drin && Math.abs(x - keeper.nach[0]) < 84 && Math.abs(y - keeper.nach[1]) < 74;
      wir.push(drin && !gehalten);
      melde(gehalten ? 'Gehalten!' : drin ? eins(['Tor!', 'Drin!', 'Unhaltbar!']) : amRahmen ? 'Aluminium!' : 'Vorbei!', drin && !gehalten);
    }
    function ergebnisHalten() {
      const n = keeper.nach, drin = !n || Math.hypot(flug.z[0] - n[0], flug.z[1] - n[1]) > 100;
      die.push(drin);
      melde(drin ? 'Gegentor' : eins(['Gehalten!', 'Was für eine Parade!', 'Festgehalten!']), !drin);
    }
    function melde(text, gut) { meldung = { text, gut }; phase = 'pause'; uhr = 0; gut ? ton.tor() : ton.daneben(); }

    function weiter() {
      const a = summe(wir), b = summe(die), restWir = Math.max(0, 5 - wir.length), restDie = Math.max(0, 5 - die.length);
      const vorbei = wir.length >= 5 && die.length >= 5 ? wir.length === die.length && a !== b : a > b + restDie || b > a + restWir;
      if (!vorbei) return bereit(wir.length > die.length ? 'halten' : 'schiessen');
      if (a < b) {
        spielende('Ausgeschieden', `${a}:${b} gegen ${gegner.name}. Du hast ${runde} ${runde === 1 ? 'Runde' : 'Runden'} gewonnen.`, 5 + runde * 10, mannschaft);
        return bereit('ende');
      }
      runde++;
      bestwert('elfmeter', runde);
      const pokal = runde === 4;
      spielende(pokal ? 'Pokalsieger!' : 'Runde gewonnen', `${a}:${b} gegen ${gegner.name}. ${pokal ? 'Der Pokal gehört dir. In der Bonusrunde werden die Torhüter noch besser.' : ''}`, pokal ? 100 : 15, neueRunde, 'Nächste Runde');
      bereit('ende');
    }

    /** Vor dem Turnier: Schütze (oder alle im Wechsel) und Torwart aussuchen. Die letzte Wahl bleibt gemerkt. */
    function mannschaft() {
      if (stopp) stopp();
      stopp = null;
      $('info').textContent = '';
      const feld = vereine.vfb.spieler.filter(s => s.pos !== 'T').sort((a, b) => 'SMAX'.indexOf(a.pos) - 'SMAX'.indexOf(b.pos)), tor = vereine.vfb.spieler.filter(s => s.pos === 'T');
      const wahl = { schuetze: 'alle', torwart: tor[0].id, ...profil.elfmeter };
      if (!feld.some(s => s.id === wahl.schuetze)) wahl.schuetze = 'alle';
      if (!tor.some(s => s.id === wahl.torwart)) wahl.torwart = tor[0].id;
      const knopf = (s, art) => `<button class="stk" data-art="${art}" data-wahl="${s.id}">${portrait(s)}<b>${sicher(nachname(s))}</b></button>`;
      buehne.innerHTML = `<div class="seite aufstellen"><div class="anpfiff"><h3>Wer schießt für den VfB?</h3><button class="k rot" id="los">Anpfiff</button></div>
        <div class="sticker"><button class="stk" data-art="schuetze" data-wahl="alle"><div class="foto alle">Alle</div><b>Im Wechsel</b></button>${feld.map(s => knopf(s, 'schuetze')).join('')}</div>
        <h3>Wer hält für den VfB, wenn der Gegner schießt?</h3><div class="sticker">${tor.map(s => knopf(s, 'torwart')).join('')}</div></div>`;
      const zeige = () => buehne.querySelectorAll('[data-art]').forEach(b => { const an = wahl[b.dataset.art] === b.dataset.wahl; b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); });
      buehne.firstChild.onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.id === 'los') return los(wahl);
        wahl[b.dataset.art] = b.dataset.wahl; ton.klick(); zeige();
      };
      zeige(); fotosLaden(buehne);
    }
    function los(wahl) {
      profil.elfmeter = wahl; profilSichern();
      schuetzen = wahl.schuetze === 'alle' ? vfbElf('MS') : [spieler[wahl.schuetze]];
      tormann = spieler[wahl.torwart];
      runde = 0; ecken = []; gegnerListe = mische(GEGNER);
      buehne.innerHTML = '';
      neueRunde();
      stopp = leinwand(buehne, spielfeld);
    }
    const spielfeld = {
      runter(x, y) {
        if (phase === 'schiessen') { ziel = [x, y - 45]; uhr = 0; }
        else if (phase === 'halten' && flug.t > 0 && !keeper.nach) keeper.nach = [klemme(x, TOR.l, TOR.r), klemme(y, TOR.o, TOR.u)];
      },
      zieh(x, y) { if (phase === 'schiessen' && ziel) ziel = [x, y - 45]; },
      hoch() { if (phase === 'schiessen' && ziel) schiessen(); },
      schritt(dt) {
        uhr += dt;
        ring = 42 + Math.cos(uhr * (4.5 + runde * .5)) * 34;
        if (flug && phase !== 'pause') {
          const vorher = flug.t;
          flug.t += dt;
          if (phase === 'halten' && vorher < 0 && flug.t >= 0) ton.schuss();
          if (flug.t >= flug.dauer) { flug.t = flug.dauer; phase === 'flug' ? ergebnisSchuss() : ergebnisHalten(); }
        }
        if (keeper.nach) {
          const k = 1 - Math.exp(-dt * 11), [zx, zy] = keeper.nach, weit = (zx - 500) / 310;
          keeper.x += (zx - weit * 95 - keeper.x) * k;
          keeper.y += (klemme(zy + 130 - Math.abs(weit) * 85, 250, 405) - keeper.y) * k;
          keeper.dreh += (weit * 1.25 - keeper.dreh) * k;
        }
        if (phase === 'pause' && uhr > 1.25) weiter();
      },
      male(c) {
        kurve(c, 260);
        c.fillStyle = '#e2001a'; c.fillRect(0, 250, B, 60);
        for (let x = 125; x < B; x += 250) schreibe(c, BANNER[(x - 125) / 250], x, 281, 27, '#fff');
        rasen(c, 310);
        // Tor
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.beginPath();
        for (let x = TOR.l; x <= TOR.r; x += 20) { c.moveTo(x, TOR.o); c.lineTo(x, TOR.u); }
        for (let y = TOR.o; y <= TOR.u; y += 20) { c.moveTo(TOR.l, y); c.lineTo(TOR.r, y); }
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, TOR.u, B, 4);
        strich(c, [[TOR.l, TOR.u + 2], [TOR.l, TOR.o], [TOR.r, TOR.o], [TOR.r, TOR.u + 2]], 11, '#fff');
        kreis(c, PUNKT[0], PUNKT[1] + 14, 9, '#fff');

        const halten = phase === 'halten' || (phase === 'pause' && die.length === wir.length && die.length);
        const farben = halten ? { trikot: '#ffb000', hose: '#1b1d24', haut: VFB.haut } : { trikot: '#5b2d8e', hose: '#5b2d8e', haut: gegner.haut };
        const huepf = keeper.nach ? 0 : Math.sin(uhr * 6) * 5;
        figur(c, keeper.x + huepf, keeper.y, 165, { ...farben, arme: keeper.nach ? 'hoch' : 'seite', dreh: keeper.dreh, handschuh: true });

        // Schütze
        const dran = (liste, l) => liste[(phase === 'pause' ? l.length - 1 : l.length) % liste.length];
        const schuetze = halten ? gegner : VFB, anlauf = flug ? klemme(1 + flug.t * (halten ? 1.6 : 9), 0, 1) : 0;
        if (phase !== 'ende') figur(c, 340 + anlauf * 105, 645 - anlauf * 40, 185, { ...schuetze, hinten: true, nr: (halten ? dran(gegnerSchuetzen, die) : dran(schuetzen, wir)).nr, schritt: anlauf > 0 && anlauf < 1 ? uhr * 16 : 0 });

        // Ball
        const p = flug ? klemme(flug.t / flug.dauer, 0, 1) : 0, z = flug ? flug.z : PUNKT;
        const bx = PUNKT[0] + (z[0] - PUNKT[0]) * p + (flug ? flug.bogen : 0) * Math.sin(p * Math.PI), by = PUNKT[1] + (z[1] - PUNKT[1]) * p - Math.sin(p * Math.PI) * 30;
        ball(c, bx, by, 24 - p * 9, p * 9);

        if (phase === 'schiessen' && ziel) {
          c.lineWidth = 5; c.strokeStyle = ring < 28 ? '#ffd21f' : '#fff';
          c.beginPath(); c.arc(ziel[0], ziel[1], ring, 0, 7); c.stroke();
          kreis(c, ziel[0], ziel[1], 5, '#ffd21f');
        }
        // Wer gerade dran ist: links der VfB, rechts der Gegner
        if (phase !== 'ende') {
          plakette(c, halten ? tormann : dran(schuetzen, wir), 110, 530, 72, halten ? '#ffb000' : '#fff', true);
          plakette(c, halten ? dran(gegnerSchuetzen, die) : gegnerTor, 890, 545, 60, halten ? '#fff' : '#b48be0', true);
        }
        // Anzeigetafel
        c.fillStyle = '#1b1d24'; c.fillRect(270, 12, 460, 78);
        [['Stuttgart', wir, 34], [gegner.name, die, 68]].forEach(([n, l, y]) => {
          schreibe(c, n, 290, y, 24, '#fff', 'left');
          const ab = Math.max(0, l.length - 5);
          for (let i = 0; i < 5; i++) {
            const w = l[ab + i];
            kreis(c, 480 + i * 34, y, 11, w === undefined ? '#444956' : w ? '#3fbf6b' : '#e2001a');
          }
          schreibe(c, summe(l), 700, y, 28, '#ffd21f');
        });
        const hinweis = phase === 'schiessen' && !ziel ? 'Finger aufs Tor halten. Loslassen, wenn der Ring klein ist.' : phase === 'halten' && !keeper.nach ? (flug.t < 0 ? 'Gleich kommt der Schuss …' : 'Tipp auf den Ball!') : '';
        if (hinweis) { c.fillStyle = 'rgba(27,29,36,.85)'; c.fillRect(205, 430, 720, 44); schreibe(c, hinweis, 565, 453, 24, '#fff', 'center', 600); }
        if (phase === 'pause') {
          c.fillStyle = meldung.gut ? '#e2001a' : '#1b1d24'; c.fillRect(0, 430, B, 96);
          schreibe(c, meldung.text, 500, 480, 66, '#fff', 'center', 800);
        }
      },
    };
    mannschaft();
    return () => stopp && stopp();
  },
};
