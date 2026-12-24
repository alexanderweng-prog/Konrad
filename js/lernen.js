'use strict';
// Lernbereich: Kapitel mit Lernkarten und Übungen, dazu die Lernspiele.
// Die Kapitel haben dasselbe Format wie in der Lernapp Familie Weng und lassen sich von dort kopieren.

const kapitelListe = [];
function kapitel(k) { kapitelListe.push(k); }

const lernstand = k => profil.lern[k.id] = profil.lern[k.id] || {};
const sitzt = k => k.uebungen.filter((_, i) => lernstand(k)[i] >= 2).length;
const leseZahl = text => {
  let t = String(text).replace(/\s/g, '').replace(/[−–]/g, '-');
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
  t = t.replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
};
const glatt = t => String(t).normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[’´`]/g, "'").toLowerCase();
const zahlText = z => String(z).replace('.', ',');

/** Wählt n Fragen; was noch nicht sitzt, kommt öfter dran. */
function ziehe(liste, n) {
  const pool = liste.flatMap(k => k.uebungen.map((f, i) => ({ f, i, k, rang: (lernstand(k)[i] || 0) + zufall(0, 1.5) })));
  return mische(pool.sort((a, b) => a.rang - b.rang).slice(0, n));
}

/** Zeigt eine Frage in ziel und ruft nach „Weiter“ fertig(richtig) auf. */
function frageZeigen(ziel, { f, i, k }, kopfzeile, fertig) {
  const mehr = f.typ === 'mehrfach', wahlen = f.optionen ? mische(f.optionen.map((text, nr) => ({ text, nr }))) : [];
  const eingabe = {
    zahl: `<div class="zahlfeld"><output id="wert"></output><span>${f.einheit || ''}</span></div><div class="tasten">${['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '⌫'].map(t => `<button data-t="${t}" ${t === '⌫' ? 'aria-label="Löschen"' : ''}>${t}</button>`).join('')}</div>`,
    wort: '<input id="wert" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Deine Antwort">',
    zuordnen: f.paare ? `<div class="paare">${mische(f.paare.map((p, n) => ({ p, n }))).map(({ p, n }) => `<label><span>${sicher(p.links)}</span><select data-n="${n}"><option value="">Wählen …</option>${mische(f.paare).map(q => `<option>${sicher(q.rechts)}</option>`).join('')}</select></label>`).join('')}</div>` : '',
  }[f.typ] || `<div class="antworten">${wahlen.map(o => `<button data-o="${o.nr}">${sicher(o.text)}</button>`).join('')}</div>`;
  const pruefKnopf = f.typ === 'auswahl' ? '' : '<button class="k rot" id="pruefen">Prüfen</button>';
  ziel.innerHTML = `<div class="seite frage"><p class="leise">${kopfzeile}</p><h2>${sicher(f.frage)}</h2>${f.zeige ? `<p class="zeige">${sicher(f.zeige)}</p>` : ''}${eingabe}<div class="erkl" aria-live="polite">${mehr ? 'Es können mehrere Antworten richtig sein.' : ''}</div><div class="knoepfe">${pruefKnopf}</div></div>`;
  const w = ziel.querySelector('#wert'), erkl = ziel.querySelector('.erkl'), seite = ziel.firstChild;
  let vorbei = false;

  function loese(ok, loesung) {
    vorbei = true;
    lernstand(k)[i] = ok ? (lernstand(k)[i] || 0) + 1 : 0;
    const paket = ok && richtigGezaehlt();
    profilSichern();
    ok ? ton.tor() : ton.daneben();
    erkl.className = 'erkl ' + (ok ? 'gut' : 'schlecht');
    erkl.innerHTML = `<b>${ok ? eins(['Richtig!', 'Genau!', 'Treffer!']) : 'Nicht ganz.'}</b> ${!ok && loesung ? `Richtig ist: ${sicher(loesung)}.` : ''} ${sicher(f.erklaerung || '')}${paket ? '<br><b>Du hast ein Stickerpäckchen gewonnen!</b>' : ''}`;
    const b = document.createElement('button');
    b.className = 'k rot'; b.textContent = 'Weiter'; b.onclick = () => fertig(ok);
    ziel.querySelector('.knoepfe').replaceChildren(b);
    b.scrollIntoView({ block: 'nearest' });
  }
  function pruefe() {
    if (f.typ === 'zahl') { const z = leseZahl(w.textContent); if (!Number.isNaN(z)) loese(Math.abs(z - f.antwort) < 1e-9, zahlText(f.antwort) + (f.einheit ? ' ' + f.einheit : '')); }
    else if (f.typ === 'wort') { if (w.value.trim()) { w.blur(); const a = [].concat(f.antwort); loese(a.map(glatt).includes(glatt(w.value)), a[0]); } }
    else if (mehr) {
      const an = [...seite.querySelectorAll('.an')].map(b => +b.dataset.o);
      if (an.length) loese(an.length === f.richtig.length && an.every(x => f.richtig.includes(x)), f.richtig.map(x => f.optionen[x]).join(', '));
    } else {
      const felder = [...seite.querySelectorAll('select')];
      if (felder.every(s => s.value)) loese(felder.every(s => s.value === f.paare[s.dataset.n].rechts), f.paare.map(p => `${p.links} – ${p.rechts}`).join('; '));
    }
  }
  seite.onclick = e => {
    const b = e.target.closest('button');
    if (!b || vorbei) return;
    if (b.id === 'pruefen') pruefe();
    else if (b.dataset.t) { ton.klick(); w.textContent = b.dataset.t === '⌫' ? w.textContent.slice(0, -1) : (w.textContent + b.dataset.t).slice(0, 10); }
    else if (b.dataset.o && mehr) b.classList.toggle('an');
    else if (b.dataset.o) {
      seite.querySelectorAll('[data-o]').forEach(x => { if (+x.dataset.o === f.richtig) x.classList.add('ja'); });
      if (+b.dataset.o !== f.richtig) b.classList.add('nein');
      loese(+b.dataset.o === f.richtig, f.optionen[f.richtig]);
    }
  };
  seite.onkeydown = e => { if (e.key === 'Enter' && f.typ === 'wort' && !vorbei) pruefe(); };
}

// ---------- Kapitel: Lernkarten und Üben ----------
function kapitelSpiel(k) {
  return {
    titel: k.titel, von: 'lernen',
    start(buehne) {
      let lebt = true;
      function karten(i) {
        const c = k.karten[i];
        $('info').textContent = `Karte ${i + 1} von ${k.karten.length}`;
        buehne.innerHTML = `<div class="seite frage"><h2>${sicher(c.titel)}</h2>${c.zeige ? `<p class="zeige">${sicher(c.zeige)}</p>` : ''}<p class="karteText">${sicher(c.text)}</p>${c.merksatz ? `<p class="merksatz">${sicher(c.merksatz)}</p>` : ''}<div class="knoepfe">${i ? '<button class="k" id="vor">Vorige Karte</button>' : ''}<button class="k rot" id="nach">${i < k.karten.length - 1 ? 'Nächste Karte' : 'Jetzt üben'}</button></div></div>`;
        if (i) buehne.querySelector('#vor').onclick = () => karten(i - 1);
        buehne.querySelector('#nach').onclick = () => i < k.karten.length - 1 ? karten(i + 1) : ueben();
      }
      function ueben() {
        const runde = ziehe([k], 10);
        let gut = 0;
        const stell = n => {
          if (!lebt) return;
          if (n === runde.length) return spielende(`${gut} von ${runde.length} richtig`, `${sitzt(k)} von ${k.uebungen.length} Aufgaben sitzen schon sicher. Bis zum nächsten Päckchen fehlen noch ${10 - profil.richtig % 10} richtige Antworten.`, 0, ueben, 'Weiter üben');
          $('info').textContent = `Aufgabe ${n + 1} von ${runde.length}`;
          frageZeigen(buehne, runde[n], k.fach, ok => { gut += ok; stell(n + 1); });
        };
        stell(0);
      }
      buehne.innerHTML = `<div class="seite frage"><h2>${sicher(k.titel)}</h2><p>${sitzt(k)} von ${k.uebungen.length} Aufgaben sitzen schon.</p><div class="knoepfe"><button class="k" id="l">Lernkarten ansehen</button><button class="k rot" id="u">Üben</button></div></div>`;
      buehne.querySelector('#l').onclick = () => karten(0);
      buehne.querySelector('#u').onclick = ueben;
      return () => { lebt = false; };
    },
  };
}

// ---------- Lernspiele: erst drei richtige Antworten, dann eine Runde spielen ----------
// Spielfigur: der Fuchs, bis das eigene Maskottchen geladen ist (siehe start.js)
let figurBild = 'data:image/svg+xml,' + encodeURIComponent(FUCHS.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="190" '));
function rundenspiel(id, titel) {
  spiele[id] = {
    titel, von: 'lernen',
    kurz: () => profil.best[id] ? `Rekord ${profil.best[id]}` : '',
    start(buehne) {
      let lebt = true;
      async function los() {
        $('info').textContent = '';
        buehne.innerHTML = '<div class="spielfeld"></div>';
        const r = await LernSpiel[id](buehne.firstChild, { sekunden: 40, leben: 3, stufe: 'mittel', bild: figurBild });
        if (!lebt || r.abgebrochen) return;
        const neu = bestwert(id, r.punkte);
        spielende(`${r.punkte} Punkte`, neu ? 'Neuer Rekord!' : `Dein Rekord ist ${profil.best[id]}.`, Math.min(40, r.punkte), fragen, 'Neue Runde');
      }
      function fragen() {
        const pool = ziehe(kapitelListe, 60);
        let gut = 0, n = 0;
        const stell = () => {
          if (!lebt) return;
          if (gut === 3) return los();
          $('info').textContent = `Energie: ${gut} von 3`;
          const q = pool[n++ % pool.length];
          frageZeigen(buehne, q, `${q.k.fach}: ${q.k.titel}`, ok => { gut += ok; stell(); });
        };
        stell();
      }
      fragen();
      return () => { lebt = false; LernSpiel.stopp(); };
    },
  };
}
rundenspiel('faenger', 'Ballfänger');
rundenspiel('flug', 'Himmelsflug');
rundenspiel('jagd', 'Monsterjagd');

spiele.sortieren = {
  titel: 'Sortier-Rennen', von: 'lernen',
  kurz: () => profil.best.sortieren ? `Rekord ${profil.best.sortieren} %` : '',
  start(buehne) {
    let lebt = true;
    const saetze = kapitelListe.flatMap(k => (k.sortieren || []).map(satz => ({ satz, fach: k.fach })));
    function wahl() {
      buehne.innerHTML = `<div class="seite frage"><h2>Was möchtest du sortieren?</h2><div class="antworten">${saetze.map((s, i) => `<button data-i="${i}">${sicher(s.satz.titel)}<small>${s.fach}</small></button>`).join('')}</div></div>`;
      buehne.firstChild.onclick = e => { const b = e.target.closest('[data-i]'); if (b) los(saetze[b.dataset.i].satz); };
    }
    async function los(satz) {
      buehne.innerHTML = '<div class="spielfeld"></div>';
      const r = await LernSpiel.sortieren(buehne.firstChild, { satz, stufe: 'mittel' });
      if (!lebt || r.abgebrochen) return;
      const p = Math.round(r.punkte / r.max * 100);
      bestwert('sortieren', p);
      const fehler = r.fehler.length ? ' Schau noch mal: ' + r.fehler.map(f => `${sicher(f.text)} gehört zu ${sicher(f.richtig)}`).join('; ') + '.' : '';
      spielende(`${r.punkte} von ${r.max} richtig`, 'Fertig sortiert.' + fehler, r.punkte * 2, wahl, 'Weiter sortieren');
    }
    wahl();
    return () => { lebt = false; LernSpiel.stopp(); };
  },
};
