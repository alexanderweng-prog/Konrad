'use strict';
// Wer bin ich?: Ein Spielerfoto wird langsam scharf. Je früher richtig, desto mehr Punkte.

spiele.werbinich = {
  titel: 'Wer bin ich?', von: 'spielen',
  kurz: () => profil.best.werbinich ? `${profil.best.werbinich} Punkte` : '',
  start(buehne) {
    const RUNDEN = 10, DAUER = 16, STUFEN = [4, 5, 6, 8, 10, 13, 17, 24, 40, 200]; // Bildpunkte in der Breite
    let topf, runde, punkte, zeit, dran, bild, klar, laeuft = true, zuletzt = 0, c;
    const klein = document.createElement('canvas'), k = klein.getContext('2d');

    function auswahl() {
      dran = null;
      $('info').textContent = '';
      buehne.innerHTML = `<div class="seite frage"><h2>Wen willst du erraten?</h2><p class="karteText">Das Foto ist zuerst ganz unscharf. Je früher du den Spieler erkennst, desto mehr Punkte bekommst du.</p>
        <div class="antworten"><button data-w="vfb">Nur VfB-Spieler<small>Für den Anfang</small></button><button data-w="alle">Ganze Bundesliga<small>Für echte Kenner</small></button></div></div>`;
      buehne.firstChild.onclick = e => {
        const b = e.target.closest('[data-w]');
        if (!b) return;
        topf = mische(b.dataset.w === 'vfb' ? vereine.vfb.spieler : Object.values(spieler).filter(s => !s.ausland));
        runde = punkte = 0;
        ton.klick(); naechster();
      };
    }

    /** Nächsten Spieler laden; wer kein Foto hat, wird übersprungen. */
    function naechster() {
      if (runde === RUNDEN || !topf.length) return ende();
      const s = topf.pop(), foto = new Image();
      foto.onerror = () => laeuft && naechster();
      foto.onload = () => {
        if (!laeuft) return;
        runde++; dran = s; bild = foto; zeit = 0; klar = false;
        zeigeRunde();
      };
      foto.src = fotoPfad(s.id);
    }
    function zeigeRunde() {
      const kollegen = mische(dran.verein.spieler.filter(s => s !== dran)), gleich = kollegen.filter(s => s.pos === dran.pos);
      const antworten = mische([dran, ...[...new Set([...gleich, ...kollegen])].slice(0, 3)]);
      $('info').textContent = `Bild ${runde} von ${RUNDEN}, ${punkte} Punkte`;
      buehne.innerHTML = `<div class="seite raten"><canvas width="400" height="440" role="img" aria-label="Unscharfes Spielerfoto"></canvas><div>
        <h2>Wer bin ich?</h2><p class="leise">Ich spiele bei ${sicher(dran.verein.name)}.</p><p class="wert"><b></b> Punkte</p>
        <div class="antworten">${antworten.map(s => `<button data-s="${s.id}">${sicher(s.name)}</button>`).join('')}</div><div class="erkl" role="status"></div><div class="knoepfe"></div></div></div>`;
      c = buehne.querySelector('canvas').getContext('2d');
      buehne.querySelector('.antworten').onclick = e => { const b = e.target.closest('[data-s]'); if (b && !klar) antwort(b); };
      male();
    }
    const wert = () => Math.max(1, 10 - Math.floor(zeit / DAUER * 10));
    function male() {
      const n = klar ? 200 : STUFEN[Math.min(STUFEN.length - 1, Math.floor(zeit / DAUER * STUFEN.length))], hoch = Math.round(n * 1.1);
      klein.width = n; klein.height = hoch;
      k.drawImage(bild, 0, 0, n, hoch);
      c.imageSmoothingEnabled = n === 200;
      c.drawImage(klein, 0, 0, n, hoch, 0, 0, 400, 440);
      buehne.querySelector('.wert b').textContent = klar ? klar.punkte : wert();
    }
    function antwort(b) {
      const richtig = b.dataset.s === dran.id, p = dran.profil;
      klar = { punkte: richtig ? wert() : 0 };
      punkte += klar.punkte;
      richtig ? ton.tor() : ton.daneben();
      buehne.querySelectorAll('[data-s]').forEach(x => { x.disabled = true; x.classList.toggle('ja', x.dataset.s === dran.id); });
      if (!richtig) b.classList.add('nein');
      const e = buehne.querySelector('.erkl');
      e.className = 'erkl ' + (richtig ? 'gut' : 'schlecht');
      e.innerHTML = `<b>${richtig ? 'Richtig!' : 'Leider nein.'}</b> ${sicher(dran.name)}, ${POSITION[dran.pos]}${dran.nr ? `, Nummer ${dran.nr}` : ''}${p && p.tore ? `, ${p.tore} ${p.tore === 1 ? 'Bundesliga-Tor' : 'Bundesliga-Tore'}` : ''}.`;
      const w = document.createElement('button');
      w.className = 'k rot'; w.textContent = runde === RUNDEN ? 'Ergebnis' : 'Weiter'; w.onclick = () => { ton.klick(); w.disabled = true; naechster(); };
      buehne.querySelector('.knoepfe').append(w);
      $('info').textContent = `Bild ${runde} von ${RUNDEN}, ${punkte} Punkte`;
      male();
    }
    function ende() {
      dran = null;
      const neu = bestwert('werbinich', punkte);
      spielende(punkte >= 70 ? 'Du kennst sie alle!' : punkte >= 40 ? 'Stark geraten!' : 'Geschafft!', `Du hast ${punkte} von ${RUNDEN * 10} Punkten.${neu ? ' Neuer Bestwert!' : ''}`, Math.ceil(punkte / 3), auswahl);
    }
    const bildlauf = t => {
      if (!laeuft) return;
      const dt = Math.min((t - zuletzt) / 1000 || 0, .1), vorher = zeit;
      zuletzt = t;
      if (dran && !klar && !pausiert()) { zeit += dt; if (Math.floor(vorher / DAUER * 10) !== Math.floor(zeit / DAUER * 10)) male(); }
      requestAnimationFrame(bildlauf);
    };
    auswahl();
    requestAnimationFrame(bildlauf);
    return () => { laeuft = false; };
  },
};
