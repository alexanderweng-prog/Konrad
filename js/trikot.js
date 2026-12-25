'use strict';
// Trikot-Designer: Das eigene Trikot tragen danach alle gezeichneten VfB-Figuren in den Spielen.

const TRIKOT_VFB = { muster: 'ring', trikot: '#ffffff', ring: '#e2001a', hose: '#ffffff' };
const FARBEN = { Weiß: '#ffffff', Rot: '#e2001a', Schwarz: '#1b1d24', Gelb: '#ffd21f', Orange: '#ff8a00', Pink: '#ff5fa8', Lila: '#7a3fc0', Blau: '#1c4fb7', Himmelblau: '#7cc7f0', Türkis: '#12a79d', Grün: '#2f9a4e', Grau: '#a3abb7' };
const MUSTERNAMEN = { ring: 'Brustring', streifen: 'Längsstreifen', quer: 'Querstreifen', haelfte: 'Halb und halb', schaerpe: 'Schärpe', karo: 'Karo', punkte: 'Punkte', glatt: 'Einfarbig' };

const trikotAnziehen = () => Object.assign(VFB, TRIKOT_VFB, profil.trikot);
trikotAnziehen();

spiele.trikot = {
  titel: 'Trikot-Designer', von: 'spielen',
  start(buehne) {
    const farbreihe = (art, titel) => `<h3>${titel}</h3><div class="farben">${Object.entries(FARBEN).map(([n, f]) => `<button data-art="${art}" data-wert="${f}" style="background:${f}" aria-label="${titel}: ${n}"></button>`).join('')}</div>`;
    buehne.innerHTML = `<div class="seite trikotbau"><div class="vorschau"><canvas width="900" height="840" role="img" aria-label="Dein Trikot von vorn und von hinten"></canvas>
        <div class="knoepfe"><button class="k" data-tun="zufall">Überrasch mich</button><button class="k" data-tun="vfb">VfB-Trikot</button></div></div>
      <div><h3>Muster</h3><div class="wahl">${Object.entries(MUSTERNAMEN).map(([m, n]) => `<button data-art="muster" data-wert="${m}">${n}</button>`).join('')}</div>
        ${farbreihe('trikot', 'Grundfarbe')}${farbreihe('ring', 'Musterfarbe und Stutzen')}${farbreihe('hose', 'Hose')}
        <h3>Name und Nummer</h3><div class="einnaehen"><input id="tName" maxlength="14" value="${sicher(profil.name)}" aria-label="Name"><input id="tNr" inputmode="numeric" maxlength="2" value="${profil.nr}" aria-label="Rückennummer"></div>
        <p class="leise">Dein Trikot ist gleich gespeichert. Beim Elfmeter, in der Abwehrschlacht und auf den Bildern trägt es deine Mannschaft.</p></div></div>`;
    const cv = buehne.querySelector('canvas'), c = cv.getContext('2d');
    function zeige() {
      trikotAnziehen();
      c.setTransform(3, 0, 0, 3, 0, 0);
      grund(c, '#8fd0ee'); c.fillStyle = '#8fd0ee'; c.fillRect(0, 0, 300, 280); wiese(c, 236);
      figur(c, 84, 262, 238); figur(c, 216, 262, 238, { ...VFB, hinten: true, nr: profil.nr, name: profil.name });
      buehne.querySelectorAll('[data-art]').forEach(b => { const an = VFB[b.dataset.art] === b.dataset.wert; b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); });
    }
    const nimm = neu => { profil.trikot = { ...TRIKOT_VFB, ...profil.trikot, ...neu }; profilSichern(); ton.klick(); zeige(); };
    buehne.firstChild.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.art) nimm({ [b.dataset.art]: b.dataset.wert });
      else if (b.dataset.tun === 'vfb') nimm(TRIKOT_VFB);
      else if (b.dataset.tun === 'zufall') { const [a, z, h] = mische(Object.values(FARBEN)); nimm({ muster: eins(Object.keys(MUSTERNAMEN)), trikot: a, ring: z, hose: eins([a, z, h]) }); }
    };
    buehne.querySelector('#tName').oninput = e => { profil.name = e.target.value.trim() || 'Konrad'; profilSichern(); zeige(); };
    buehne.querySelector('#tNr').oninput = e => { profil.nr = klemme(parseInt(e.target.value, 10) || 1, 1, 99); profilSichern(); zeige(); };
    zeige();
  },
};
