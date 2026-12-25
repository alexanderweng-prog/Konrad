'use strict';
// Fritzle zum Kümmern: füttern, trainieren, kraulen, einkleiden. Es kann nichts Schlimmes passieren: Die Werte fallen langsam und nie unter 20.

const FUTTER = [['🍎', 'Apfel', 3, 15], ['🥨', 'Brezel', 5, 25], ['🥟', 'Maultaschen', 8, 40]];   // Zeichen, Name, Münzen, macht satt
/** Zubehör als Zeichnung über dem Bild (536 x 640). Je Platz geht nur ein Teil. */
const ZUBEHOER = {
  schal: { name: 'Fanschal', preis: 40, platz: 'hals', bild: '<path d="M420 236c40 6 62-26 112-10" stroke="#1b1d24" stroke-width="48"/><path d="M300 262c34 40 92 30 126-34" stroke="#1b1d24" stroke-width="48"/><path d="M420 236c40 6 62-26 112-10M300 262c34 40 92 30 126-34" stroke="#e2001a" stroke-width="40"/><path d="M300 262c34 40 92 30 126-34M420 236c40 6 62-26 112-10" stroke="#fff" stroke-width="40" stroke-dasharray="20 22" stroke-linecap="butt"/>' },
  ball: { name: 'Fußball', preis: 50, platz: 'ball', bild: '<circle cx="66" cy="300" r="50" fill="#fff" stroke="#1b1d24" stroke-width="7"/><path d="M66 278l21 15-8 25H53l-8-25zM66 278v-26M87 293l25-8M79 318l15 22M53 318l-15 22M45 293l-25-8" fill="#1b1d24" stroke="#1b1d24" stroke-width="6"/>' },
  brille: { name: 'Sonnenbrille', preis: 60, platz: 'augen', bild: '<path d="M256 78l64 4-8 44c-20 12-46 6-54-10zM328 84l76 6-6 44c-24 14-56 8-66-12z" fill="#1b1d24" stroke="#1b1d24" stroke-width="8"/><path d="M314 92l22 2M402 98l30 4" stroke="#1b1d24" stroke-width="11"/><path d="M270 92l18 2M344 98l20 2" stroke="#fff" stroke-width="7"/>' },
  binde: { name: 'Kapitänsbinde', preis: 80, platz: 'arm', bild: '<path d="M424 276l60-16" stroke="#1b1d24" stroke-width="42" stroke-linecap="butt"/><path d="M426 275l56-15" stroke="#ffd21f" stroke-width="32" stroke-linecap="butt"/><text x="455" y="279" font-size="32" font-weight="800" text-anchor="middle" fill="#1b1d24" transform="rotate(-15 455 268)">C</text>' },
  fahne: { name: 'Fahne', preis: 100, platz: 'hand', bild: '<path d="M452 430l54-320" stroke="#1b1d24" stroke-width="15"/><path d="M452 430l54-320" stroke="#c98f3a" stroke-width="8"/><path d="M506 112c36-26 60 16 104-8l-14 96c-40 22-66-20-106 6z" fill="#fff" stroke="#1b1d24" stroke-width="6"/><path d="M501 142c36-26 62 16 105-8l-5 34c-42 22-68-20-105 6z" fill="#e2001a"/>' },
  muetze: { name: 'Nikolausmütze', preis: 120, platz: 'kopf', bild: '<path d="M232 34C260-40 340-90 440-60c44 14 50 60 34 96-14-26-34-34-52-32l16 78z" fill="#e2001a" stroke="#1b1d24" stroke-width="7"/><path d="M224 38l212 48" stroke="#1b1d24" stroke-width="50"/><path d="M224 38l212 48" stroke="#fff" stroke-width="38"/><circle cx="474" cy="46" r="25" fill="#fff" stroke="#1b1d24" stroke-width="6"/>' },
  krone: { name: 'Meisterkrone', preis: 250, platz: 'kopf', bild: '<path d="M268 22l-6-84 44 36 38-56 28 66 52-20-24 92z" fill="#ffd21f" stroke="#1b1d24" stroke-width="7"/><circle cx="306" cy="6" r="9" fill="#e2001a"/><circle cx="346" cy="16" r="9" fill="#1c4fb7"/><circle cx="384" cy="26" r="9" fill="#e2001a"/>' },
};

const fritz = profil.fritzle = Object.assign({ satt: 70, fit: 60, laune: 70, zeit: Date.now(), hat: [], traegt: [], geschenk: '' }, profil.fritzle);
function fritzAltern() {
  const stunden = Math.max(0, (Date.now() - fritz.zeit) / 3600e3);
  for (const [wert, jeStunde] of [['satt', 2], ['fit', 1.5], ['laune', 2]]) fritz[wert] = Math.min(fritz[wert], Math.max(20, fritz[wert] - stunden * jeStunde));
  fritz.zeit = Date.now();
}

/** Fritzle mit allem, was er trägt. Am Spieltag hat er immer den Schal um. */
function fritzleBild() {
  if (figurBild.startsWith('data:image/svg')) return FUCHS; // noch kein eigenes Bild da
  const an = heuteSpielt() && !fritz.traegt.includes('schal') ? [...fritz.traegt, 'schal'] : fritz.traegt;
  return `<div class="fritz"><img src="${figurBild}" alt=""><svg viewBox="0 0 536 640" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Object.keys(ZUBEHOER).filter(z => an.includes(z)).map(z => `<g>${ZUBEHOER[z].bild}</g>`).join('')}</svg></div>`;
}

spiele.fritzle = {
  titel: 'Fritzle', von: 'spielen',
  start(buehne) {
    let baelle = 0, uhr = null;
    fritzAltern();
    const spruch = () => fritz.satt < 40 ? 'Mein Bauch knurrt! Hast du eine Brezel?' : fritz.fit < 40 ? 'Ich roste ein. Trainierst du mit mir?' : fritz.laune < 40 ? 'Kraulst du mich ein bisschen?'
      : heuteSpielt() ? 'Heute spielt der VfB! Ich bin so aufgeregt!' : eins(['Schön, dass du da bist!', 'Auf geht’s, VfB!', 'Mir geht es super!', `${profil.name}, du bist der Beste!`]);
    buehne.innerHTML = `<div class="fritzheim"><div class="wiese"><p class="blase1" role="status"></p><button class="kerl" aria-label="Fritzle kraulen"></button></div>
      <div class="pflege"><div class="werte"></div><h3>Füttern</h3><div class="wahl">${FUTTER.map(([z, n, p], i) => `<button data-futter="${i}"><span>${z}</span> ${n}<small>${p} Münzen</small></button>`).join('')}</div>
        <h3>Bewegen</h3><div class="wahl"><button data-tun="training"><span>⚽</span> Training<small>kostet nichts</small></button></div>
        <h3>Anziehen</h3><div class="wahl schrank"></div></div></div>`;
    const wiesn = buehne.querySelector('.wiese'), kerl = buehne.querySelector('.kerl');

    const sage = text => { buehne.querySelector('.blase1').textContent = text; };
    function huepf() { kerl.classList.remove('huepf'); void kerl.offsetWidth; kerl.classList.add('huepf'); }
    function steigt(wert, um) { fritz[wert] = Math.min(100, fritz[wert] + um); }
    function zeige() {
      profilSichern();
      $('info').textContent = `${profil.muenzen} Münzen`;
      kerl.innerHTML = fritzleBild();
      buehne.querySelector('.werte').innerHTML = [['satt', 'Satt'], ['fit', 'Fit'], ['laune', 'Laune']].map(([w, n]) => `<p><span>${n}</span><span class="balken"><i class="${fritz[w] < 40 ? 'm' : ''}" style="width:${fritz[w]}%"></i></span></p>`).join('');
      buehne.querySelector('.schrank').innerHTML = Object.entries(ZUBEHOER).map(([k, z]) => {
        const hat = fritz.hat.includes(k), an = fritz.traegt.includes(k);
        return `<button data-teil="${k}" class="${an ? 'an' : ''}" aria-pressed="${an}">${z.name}<small>${an ? 'trägt er' : hat ? 'anziehen' : `${z.preis} Münzen`}</small></button>`;
      }).join('');
    }
    /** Geht es ihm rundum gut, gibt es einmal am Tag ein Geschenk. */
    function danach() {
      const heute = new Date().toDateString();
      if (fritz.geschenk !== heute && fritz.satt >= 80 && fritz.fit >= 80 && fritz.laune >= 80) {
        fritz.geschenk = heute; profil.muenzen += 20;
        sage('Mir geht es prächtig! Hier sind 20 Münzen für dich.');
        ton.tor();
      }
      zeige();
    }
    function bezahle(preis) {
      if (profil.muenzen < preis) { sage(`Dafür fehlen dir noch ${preis - profil.muenzen} ${preis - profil.muenzen === 1 ? 'Münze' : 'Münzen'}. Spiel oder lern eine Runde!`); ton.daneben(); return false; }
      profil.muenzen -= preis;
      return true;
    }
    function ballLegen() {
      const b = document.createElement('button');
      b.className = 'trainball'; b.textContent = '⚽'; b.setAttribute('aria-label', 'Ball');
      b.style.left = zufall(8, 82) + '%'; b.style.top = zufall(22, 82) + '%';
      b.onclick = e => {
        e.stopPropagation(); b.remove(); huepf(); ton.schuss();
        if (--baelle) { sage(`Weiter! Noch ${baelle}.`); return ballLegen(); }
        steigt('fit', 30); steigt('laune', 10); fritz.satt = Math.max(20, fritz.satt - 8);
        sage('Puh, das war ein gutes Training!'); danach();
      };
      wiesn.append(b);
    }
    buehne.firstChild.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b === kerl) {
        steigt('laune', 6); huepf(); ton.klick(); sage(eins(['Hihi, das kitzelt!', 'Mehr davon!', 'Aaah, genau da!', 'Du bist mein bester Freund auf dem Platz!']));
        const herz = document.createElement('i');
        herz.className = 'herz'; herz.textContent = '❤️'; herz.style.left = zufall(35, 60) + '%';
        wiesn.append(herz); setTimeout(() => herz.remove(), 1100);
        danach();
      } else if (b.dataset.futter) {
        const [, name, preis, satt] = FUTTER[b.dataset.futter];
        if (fritz.satt >= 98) return sage('Ich bin pappsatt! Lieber später.');
        if (!bezahle(preis)) return;
        steigt('satt', satt); steigt('laune', 4); huepf(); ton.klick(); sage(`Mmh, ${name}! Danke!`); danach();
      } else if (b.dataset.tun === 'training') {
        if (baelle) return;
        baelle = 8; sage('Tipp die Bälle an, so schnell du kannst!'); ballLegen();
      } else if (b.dataset.teil) {
        const k = b.dataset.teil, z = ZUBEHOER[k];
        if (!fritz.hat.includes(k)) { if (!bezahle(z.preis)) return; fritz.hat.push(k); ton.tor(); sage(`Wow, ${z.name}! Wie sehe ich aus?`); }
        fritz.traegt = fritz.traegt.includes(k) ? fritz.traegt.filter(x => x !== k) : [...fritz.traegt.filter(x => ZUBEHOER[x].platz !== z.platz), k];
        huepf(); zeige();
      }
    };
    zeige(); sage(spruch());
    uhr = setInterval(() => { fritzAltern(); zeige(); }, 60000);
    return () => { clearInterval(uhr); profilSichern(); };
  },
};
