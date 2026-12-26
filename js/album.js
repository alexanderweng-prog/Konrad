'use strict';
// Stickeralbum: Päckchen gibt es fürs Lernen (10 richtige Antworten) oder für Münzen

const PAKET_PREIS = 40, PAKET_GROESSE = 5;

/** Eine richtige Antwort zählt fürs nächste Päckchen; gibt true zurück, wenn gerade eines voll wurde. */
function richtigGezaehlt() {
  profil.richtig++; profil.muenzen += 3;
  const voll = profil.richtig % 10 === 0;
  if (voll) profil.pakete++;
  profilSichern();
  return voll;
}

spiele.album = {
  titel: 'Stickeralbum', von: 'lernen',
  kurz: () => `${Object.keys(profil.sticker).length} von ${Object.values(spieler).filter(s => !s.ausland).length}`,
  start(buehne) {
    let l = ligen[0], v = l.vereine[0];
    const hat = s => profil.sticker[s.id] || 0;
    const doppelte = () => Object.values(profil.sticker).reduce((n, a) => n + Math.max(0, a - 1), 0);

    function male() {
      const voll = v.spieler.filter(hat).length;
      $('info').textContent = `${Object.keys(profil.sticker).length} von ${Object.values(spieler).filter(s => !s.ausland).length} Stickern`;
      buehne.innerHTML = `<div class="seite album">
        <div class="wahl"><button class="k rot" id="auf" ${profil.pakete ? '' : 'disabled'}>Päckchen öffnen (${profil.pakete})</button><button class="k" id="kauf" ${profil.muenzen >= PAKET_PREIS ? '' : 'disabled'}>Kaufen für ${PAKET_PREIS} von ${profil.muenzen} Münzen</button><button class="k" id="tausch" ${doppelte() >= 4 && voll < v.spieler.length ? '' : 'disabled'}>4 Doppelte tauschen (${doppelte()})</button></div>
        ${ligen.length > 1 ? `<div class="wahl">${ligen.map((x, i) => `<button data-l="${i}" class="${x === l ? 'an' : ''}">${x.name}</button>`).join('')}</div>` : ''}
        <div class="wahl">${l.vereine.map(x => `<button data-v="${x.id}" class="${x === v ? 'an' : ''}">${x.name}</button>`).join('')}</div>
        <h3>${v.name}: ${voll} von ${v.spieler.length}</h3>
        <div class="sticker">${v.spieler.map(s => hat(s) ? sticker(s) : `<div class="stk leer"><div class="foto">${s.nr || '?'}</div><b>${sicher(s.name)}</b></div>`).join('')}</div>
        <p class="leise">Tipp auf einen Sticker, um den Lebenslauf zu sehen. Ein Päckchen bekommst du für 10 richtige Antworten beim Lernen.</p></div>`;
      fotosLaden(buehne);
    }
    const sticker = (s, neu) => `<div class="stk" data-s="${s.id}">${portrait(s)}<b>${sicher(s.name)}</b><small>${POSITION[s.pos]}${neu === undefined && hat(s) > 1 ? `, ${hat(s)}x` : ''}${neu ? ' <em>neu</em>' : ''}</small></div>`;

    function oeffnePaket() {
      profil.pakete--;
      // Jeder dritte Sticker kommt etwa vom VfB, der Rest aus der ganzen Liga
      const zug = Array.from({ length: PAKET_GROESSE }, () => { const s = eins(Math.random() < .25 ? vereine.vfb.spieler : eins(l.vereine).spieler), neu = !hat(s); profil.sticker[s.id] = hat(s) + 1; return [s, neu]; });
      profilSichern(); ton.tor();
      dialog(`<h2>Dein Päckchen</h2><div class="sticker klein">${zug.map(([s, neu]) => sticker(s, neu)).join('')}</div>`, [...(profil.pakete ? [['Nächstes öffnen', oeffnePaket, true]] : []), ['Einkleben', male, !profil.pakete]]);
      fotosLaden($('dialogbox'));
    }
    function tausche() {
      let weg = 4;
      for (const id in profil.sticker) while (weg && profil.sticker[id] > 1) { profil.sticker[id]--; weg--; }
      const s = eins(v.spieler.filter(x => !hat(x)));
      profil.sticker[s.id] = 1; profilSichern(); ton.tor();
      dialog(`<h2>Getauscht</h2><div class="sticker klein">${sticker(s, true)}</div>`, [['Einkleben', male, true]]);
      fotosLaden($('dialogbox'));
    }
    buehne.onclick = e => {
      const bild = e.target.closest('[data-s]');
      if (bild) {
        const s = spieler[bild.dataset.s];
        dialog(`<div class="steckbrief">${portrait(s)}<div><h2>${sicher(s.name)}</h2>${lebenslauf(s)}</div></div>`, [['Zurück zum Album', null, true]]);
        return fotosLaden($('dialogbox'));
      }
      const b = e.target.closest('button');
      if (!b || !buehne.querySelector('.album')) return;
      if (b.id === 'auf') oeffnePaket();
      else if (b.id === 'kauf') { profil.muenzen -= PAKET_PREIS; profil.pakete++; profilSichern(); male(); }
      else if (b.id === 'tausch') tausche();
      else if (b.dataset.v) { v = vereine[b.dataset.v]; male(); }
      else if (b.dataset.l) { l = ligen[+b.dataset.l]; v = l.vereine[0]; male(); }
    };
    male();
    return () => { buehne.onclick = null; };
  },
};
