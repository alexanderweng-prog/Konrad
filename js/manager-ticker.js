'use strict';
// Liveticker für den Liga-Manager und das Duell: zeigt fertige Ereignisse nacheinander an.

/**
 * ereignisse: { min, text, tor?: 'h'|'g', wer?: Spieler, karte?: 'gelb'|'rot', ende?, pause?(weiter) }; pause hält an, bis weiter(neueEreignisse) kommt.
 * jubel(e): zählt das Tor für uns? abpfiff(melde, knopf): Schlussworte. Gibt die Stopp-Funktion zurück.
 */
function liveticker(buehne, { kopf, heim, gast, ereignisse, jubel, abpfiff }) {
  const el = document.createElement('div'), t = { h: 0, g: 0 };
  el.className = 'ticker';
  el.innerHTML = `${kopf ? `<p class="minute">${sicher(kopf)}</p>` : ''}<div class="stand"><span>${sicher(heim)}</span><b>0:0</b><span>${sicher(gast)}</span></div><p class="minute uhr">Anpfiff</p><div class="zeilen"></div><button class="k">Direkt zum Abpfiff</button>`;
  buehne.append(el);
  const [stand, min, zeilen, knopf] = ['.stand b', '.uhr', '.zeilen', '.k'].map(s => el.querySelector(s));
  let uhr = null, liste = [];
  const melde = text => { const p = document.createElement('p'); p.textContent = text; zeilen.prepend(p); return p; };
  const weiter = () => {
    const e = liste.shift();
    if (e.tor) { t[e.tor]++; stand.textContent = `${t.h}:${t.g}`; jubel(e) ? ton.tor() : ton.daneben(); }
    min.textContent = e.min === 45.5 ? 'Halbzeit' : e.ende ? 'Schluss' : `${e.min}. Minute`;
    const p = melde(`${e.min % 1 || e.ende ? '' : e.min + '. '}${e.text}`);
    if (e.tor) p.className = 'tor';
    if (e.karte) p.insertAdjacentHTML('afterbegin', `<i class="kaertchen ${e.karte}"></i>`);
    if (e.wer) { p.insertAdjacentHTML('afterbegin', `<span class="minifoto">${managerBild(e.wer)}</span>`); fotosLaden(p); }
    if (e.pause) { clearInterval(uhr); ton.pfiff(); return e.pause(los); }
    if (!e.ende) return;
    clearInterval(uhr); ton.pfiff();
    knopf.textContent = 'Weiter'; knopf.className = 'k rot';
    abpfiff(melde, knopf, t);
  };
  function los(neue) {
    liste = neue.sort((x, y) => x.min - y.min);
    ton.pfiff();
    clearInterval(uhr);
    uhr = setInterval(() => { if (!pausiert()) weiter(); }, 1150);
  }
  knopf.onclick = () => { while (liste.length) weiter(); };
  los(ereignisse);
  return () => clearInterval(uhr);
}
