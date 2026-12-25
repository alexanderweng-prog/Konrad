'use strict';
// Quartett (Supertrumpf): Karten mit echten Spielern vergleichen, die bessere Karte gewinnt beide

const TRUMPF = {
  tore25: { name: 'Tore 2025/26', regel: 'mehr gewinnt', wert: s => s.profil.tore25 },
  tore: { name: 'Bundesliga-Tore', regel: 'mehr gewinnt', wert: s => s.profil.tore },
  spiele: { name: 'Bundesliga-Spiele', regel: 'mehr gewinnt', wert: s => s.profil.spiele },
  titel: { name: 'Titel', regel: 'mehr gewinnt', wert: s => s.profil.titel.reduce((n, t) => n + t[1], 0) },
  gelb: { name: 'Gelbe Karten', regel: 'weniger gewinnt', wert: s => -s.profil.gelb, zeig: s => s.profil.gelb },
  alter: { name: 'Geboren', regel: 'älter gewinnt', wert: s => -s.geb, zeig: s => s.geb.toLocaleDateString('de-DE') },
  nr: { name: 'Rückennummer', regel: 'höher gewinnt', wert: s => s.nr },
};
const zeigWert = (k, s) => (TRUMPF[k].zeig || TRUMPF[k].wert)(s);

spiele.quartett = {
  titel: 'Quartett', von: 'spielen',
  kurz: () => profil.best.quartett ? `${profil.best.quartett} Siege` : '',
  start(buehne) {
    const RUNDEN = 20;
    let meine, seine, topf, ichDran, runde, offenGelegt, gewaehlt;
    const moeglich = s => s.geb && s.nr && s.profil && s.profil.spiele; // nur Spieler mit Bundesliga-Einsatz
    function neu() {
      // Eigene Sticker kommen zuerst ins Blatt
      const eigene = mische(Object.keys(profil.sticker).map(id => spieler[id]).filter(s => s && moeglich(s))).slice(0, 10);
      // Vom Rest sind acht vom VfB, damit viele bekannte Gesichter dabei sind
      const rest = mische(Object.values(spieler).filter(s => moeglich(s) && !eigene.includes(s)));
      const vfb = rest.filter(s => s.verein.id === 'vfb').slice(0, 8);
      const andere = mische([...vfb, ...rest.filter(s => !vfb.includes(s)).slice(0, 12)]);
      meine = [...eigene, ...andere.splice(0, 10 - eigene.length)]; seine = andere.splice(0, 10);
      topf = []; ichDran = true; runde = 1; naechste();
    }
    function naechste() {
      if (!meine.length || !seine.length || runde > RUNDEN) return ende();
      offenGelegt = false; gewaehlt = null; male();
      if (!ichDran) setTimeout(() => { if (buehne.querySelector('.quartett') && !offenGelegt) waehle(besterWert(seine[0])); }, 1300);
    }
    /** Der Computer nimmt den Wert, mit dem er die meisten Karten schlägt – mit etwas Zufall. */
    function besterWert(s) {
      const alle = Object.values(spieler).filter(moeglich);
      const guete = k => alle.filter(a => TRUMPF[k].wert(a) < TRUMPF[k].wert(s)).length / alle.length + zufall(0, .3);
      return Object.keys(TRUMPF).map(k => [guete(k), k]).sort((a, b) => b[0] - a[0])[0][1];
    }
    function waehle(k) {
      gewaehlt = k; offenGelegt = true;
      const a = meine.shift(), b = seine.shift(), d = TRUMPF[k].wert(a) - TRUMPF[k].wert(b);
      topf.push(a, b);
      let text;
      if (d === 0) text = 'Gleichstand. Beide Karten kommen in den Topf.';
      else { (d > 0 ? meine : seine).push(...mische(topf)); topf = []; ichDran = d > 0; text = d > 0 ? 'Deine Karte gewinnt!' : 'Der Computer gewinnt die Karten.'; d > 0 ? ton.tor() : ton.daneben(); }
      runde++;
      male(a, b, text, d);
    }
    function ende() {
      const sieg = meine.length > seine.length, gleich = meine.length === seine.length;
      if (sieg) bestwert('quartett', (profil.best.quartett || 0) + 1);
      spielende(sieg ? 'Gewonnen!' : gleich ? 'Unentschieden' : 'Verloren', `Du hast ${meine.length} Karten, der Computer ${seine.length}.`, sieg ? 30 : 10, neu);
    }
    const karte = (s, zu, meineKarte) => zu ? '<div class="karte zu"><span>?</span></div>' : `<div class="karte">${portrait(s)}<h3>${sicher(s.name)}</h3><p>${s.verein.name}, ${POSITION[s.pos]}, ${s.profil.nation}</p>${Object.entries(TRUMPF).map(([k, t]) => `<button data-k="${k}" class="${k === gewaehlt ? 'an' : ''}" ${meineKarte && ichDran && !offenGelegt ? '' : 'disabled'}><span>${t.name}<small>${t.regel}</small></span><b>${zeigWert(k, s)}</b></button>`).join('')}</div>`;
    function male(a = meine[0], b = seine[0], text, d) {
      $('info').textContent = `Runde ${Math.min(runde, RUNDEN)} von ${RUNDEN}`;
      buehne.innerHTML = `<div class="seite quartett"><div>${karte(a, false, true)}<p class="stapel">Du: ${meine.length} Karten</p></div>
        <div class="mitte"><p>${text || (ichDran ? 'Du bist dran. Tipp auf den Wert, mit dem du stechen willst.' : 'Der Computer wählt einen Wert …')}</p>${topf.length ? `<p>Im Topf: ${topf.length}</p>` : ''}${offenGelegt ? '<button class="k rot" id="weiter">Nächste Karte</button>' : ''}</div>
        <div>${karte(b, !offenGelegt)}<p class="stapel">Computer: ${seine.length} Karten</p></div></div>`;
      const seite = buehne.firstChild;
      if (d) seite.children[d > 0 ? 0 : 2].classList.add('sieger');
      seite.onclick = e => { const k = e.target.closest('[data-k]'); if (k && !k.disabled) waehle(k.dataset.k); else if (e.target.id === 'weiter') naechste(); };
      fotosLaden(seite);
    }
    neu();
  },
};
