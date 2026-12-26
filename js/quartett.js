'use strict';
// Quartett (Supertrumpf): Karten mit echten Spielern vergleichen, die bessere Karte gewinnt beide

const TRUMPF = {
  tore25: { name: 'Tore 2025/26', regel: 'mehr gewinnt', wert: s => s.profil.tore25 },
  tore: { name: 'Bundesliga-Tore', regel: 'mehr gewinnt', wert: s => s.profil.tore },
  spiele: { name: 'Bundesliga-Spiele', regel: 'mehr gewinnt', wert: s => s.profil.spiele },
  titel: { name: 'Titel', regel: 'mehr gewinnt', wert: s => s.profil.titel.reduce((n, t) => n + t[1], 0) },
  gelb: { name: 'Gelbe Karten', regel: 'weniger gewinnt', wert: s => -s.profil.gelb, zeig: s => s.profil.gelb },
  alter: { name: 'Geboren', regel: 'älter gewinnt', wert: s => -s.geb, zeig: s => s.geb.toLocaleDateString('de-DE') },
  km: { name: 'Kilometer pro Spiel', regel: 'mehr gewinnt', wert: s => s.km, zeig: s => s.km.toFixed(1).replace('.', ',') },
};
const zeigWert = (k, s) => (TRUMPF[k].zeig || TRUMPF[k].wert)(s);
/** laune = wie oft der Computer danebengreift; hilfe = Balken auf der eigenen Karte */
const STUFEN_Q = {
  leicht: { name: 'Leicht', text: 'Balken zeigen dir, was gut ist', laune: 3, hilfe: true, muenzen: 20 },
  mittel: { name: 'Mittel', text: 'Ohne Balken', laune: .9, muenzen: 30 },
  schwer: { name: 'Schwer', text: 'Der Computer spielt klug', laune: .15, muenzen: 50 },
};

spiele.quartett = {
  titel: 'Quartett', von: 'spielen',
  kurz: () => profil.best.quartett ? `${profil.best.quartett} Siege` : '',
  start(buehne) {
    const RUNDEN = 20;
    let stufe, meine, seine, topf, ichDran, runde, offenGelegt, gewaehlt;
    const moeglich = s => !s.ausland && s.geb && s.km && s.profil && s.profil.spiele; // nur Spieler, die regelmässig spielen
    const alle = Object.values(spieler).filter(moeglich);
    /** Wie gut ist dieser Wert? Anteil der Karten, die er schlägt (0 bis 1). */
    const guete = (k, s) => alle.filter(a => TRUMPF[k].wert(a) < TRUMPF[k].wert(s)).length / alle.length;

    function auswahl() {
      $('info').textContent = '';
      buehne.innerHTML = `<div class="seite frage"><h2>Wie schwer soll es sein?</h2><div class="antworten eine">${Object.entries(STUFEN_Q).map(([k, t]) => `<button data-stufe="${k}" class="${k === (profil.quartettStufe || 'leicht') ? 'an' : ''}">${t.name}<small>${t.text}</small></button>`).join('')}</div></div>`;
      buehne.firstChild.onclick = e => { const b = e.target.closest('[data-stufe]'); if (b) { profil.quartettStufe = b.dataset.stufe; profilSichern(); stufe = STUFEN_Q[b.dataset.stufe]; ton.klick(); neu(); } };
    }
    function neu() {
      // Eigene Sticker kommen zuerst ins Blatt
      const eigene = mische(Object.keys(profil.sticker).map(id => spieler[id]).filter(s => s && moeglich(s))).slice(0, 10);
      // Vom Rest sind acht vom VfB, damit viele bekannte Gesichter dabei sind
      const rest = mische(alle.filter(s => !eigene.includes(s)));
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
    /** Der Computer nimmt den besten Wert seiner Karte, je nach Stufe mit viel oder wenig Zufall. */
    const besterWert = s => Object.keys(TRUMPF).map(k => [guete(k, s) + zufall(0, stufe.laune), k]).sort((a, b) => b[0] - a[0])[0][1];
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
      spielende(sieg ? 'Gewonnen!' : gleich ? 'Unentschieden' : 'Verloren', `Du hast ${meine.length} Karten, der Computer ${seine.length}.`, sieg ? stufe.muenzen : 10, auswahl);
    }
    const karte = (s, zu, meineKarte) => zu ? '<div class="karte zu"><span>?</span></div>' : `<div class="karte${meineKarte && stufe.hilfe ? ' mitbalken' : ''}">${portrait(s)}<h3>${sicher(s.name)}</h3><p>${s.verein.name}, ${POSITION[s.pos]}, ${s.profil.nation}</p>${Object.entries(TRUMPF).map(([k, t]) => `<button data-k="${k}" class="${k === gewaehlt ? 'an' : ''}" ${meineKarte && ichDran && !offenGelegt ? '' : 'disabled'}><span>${t.name}<small>${t.regel}</small></span><b>${zeigWert(k, s)}</b>${meineKarte && stufe.hilfe ? `<i class="guete"><i style="width:${Math.round(6 + guete(k, s) * 94)}%"></i></i>` : ''}</button>`).join('')}</div>`;
    function male(a = meine[0], b = seine[0], text, d) {
      $('info').textContent = `Runde ${Math.min(runde, RUNDEN)} von ${RUNDEN}`;
      buehne.innerHTML = `<div class="seite quartett"><div>${karte(a, false, true)}<p class="stapel">Du: ${meine.length} Karten</p></div>
        <div class="mitte"><p>${text || (ichDran ? stufe.hilfe ? 'Du bist dran. Je länger der grüne Balken, desto besser ist der Wert.' : 'Du bist dran. Tipp auf den Wert, mit dem du stechen willst.' : 'Der Computer wählt einen Wert …')}</p>${topf.length ? `<p>Im Topf: ${topf.length}</p>` : ''}${offenGelegt ? '<button class="k rot" id="weiter">Nächste Karte</button>' : ''}</div>
        <div>${karte(b, !offenGelegt)}<p class="stapel">Computer: ${seine.length} Karten</p></div></div>`;
      const seite = buehne.firstChild;
      if (d) seite.children[d > 0 ? 0 : 2].classList.add('sieger');
      seite.onclick = e => { const k = e.target.closest('[data-k]'); if (k && !k.disabled) waehle(k.dataset.k); else if (e.target.id === 'weiter') naechste(); };
      fotosLaden(seite);
    }
    auswahl();
  },
};
