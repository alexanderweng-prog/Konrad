'use strict';
// Liga-Manager, Teil 3: eigenen Spieler und eigenen Verein erstellen, gezeichnete Gesichter und Wappen

const HAUTFARBEN = ['#f5d3b3', '#e9bd94', '#c98f62', '#8a5a3a', '#5a3825'], HAARFARBEN = ['#1b1d24', '#5a3a22', '#a8693a', '#e6c35c', '#c4401f', '#a3abb7', '#1c4fb7', '#2f9a4e', '#ff5fa8'];
/** Frisuren auf 100 x 110; der Kopf ist eine Ellipse um (50, 44). */
const FRISUREN = {
  kurz: '<path d="M27 42C24 14 76 14 73 42c-5-12-12-15-23-15s-18 3-23 15z"/>',
  locken: '<circle cx="31" cy="32" r="10"/><circle cx="42" cy="22" r="11"/><circle cx="57" cy="21" r="11"/><circle cx="69" cy="32" r="10"/><circle cx="50" cy="28" r="10"/>',
  lang: '<path d="M27 74C16 10 84 10 73 74c6-2 8-6 8-12C86 2 14 2 19 62c0 6 2 10 8 12z"/><path d="M27 42C24 14 76 14 73 42c-5-12-12-15-23-15s-18 3-23 15z"/>',
  igel: '<path d="M27 38l-2-14 9 5 2-14 9 9 5-13 6 12 9-8 1 13 9-4-2 14c-6-8-12-11-23-11s-17 3-23 11z"/>',
  irokese: '<path d="M43 26C40 6 60 6 57 26c-4-2-10-2-14 0z"/>',
  glatze: '',
};
const FRISURNAMEN = { kurz: 'Kurz', locken: 'Locken', lang: 'Lang', igel: 'Igel', irokese: 'Irokese', glatze: 'Glatze' };
const PUNKTE = 430, WERT_MIN = 30, WERT_MAX = 95, EIGENE_MAX = 3;

function gesicht(a, farben, nr) {
  const [f, g] = farben;
  return `<div class="foto"><svg viewBox="0 0 100 110" aria-hidden="true"><rect width="100" height="110" fill="#cfd6de"/>${a.frisur === 'lang' ? `<g fill="${a.haar}">${FRISUREN.lang}</g>` : ''}
    <path d="M8 112c0-26 18-34 42-34s42 8 42 34z" fill="${f}" stroke="#1b1d24" stroke-width="2"/><path d="M12 98h76l2 10H10z" fill="${g}"/><rect x="42" y="62" width="16" height="20" rx="7" fill="${a.haut}"/>
    <ellipse cx="50" cy="44" rx="22" ry="26" fill="${a.haut}"/><circle cx="42" cy="44" r="2.600" fill="#1b1d24"/><circle cx="58" cy="44" r="2.600" fill="#1b1d24"/><path d="M42 56q8 7 16 0" fill="none" stroke="#1b1d24" stroke-width="2.400" stroke-linecap="round"/>
    <g fill="${a.haar}">${a.frisur === 'lang' ? FRISUREN.kurz : FRISUREN[a.frisur]}</g>${nr ? `<text x="50" y="106" text-anchor="middle" font-size="15" font-weight="800" fill="${istDunkel(g) ? '#fff' : '#1b1d24'}">${nr}</text>` : ''}</svg></div>`;
}
/** Bild eines Spielers im Manager: Foto oder gezeichnetes Gesicht. */
const managerBild = s => s.aussehen ? gesicht(s.aussehen, s.verein.farben, s.nr) : portrait(s);

const SCHILDER = {   // eigene Muster in Vereinsfarben, damit man die Schilder schnell unterscheidet
  quer: g => `<path d="M8 38h84v28H8z" fill="${g}"/>`, halb: g => `<path d="M50 8h42v50c0 28-20 42-42 52z" fill="${g}"/>`,
  streifen: g => `<path d="M22 8h12v84l-12-10zM44 8h12v98l-6 4-6-4zM66 8h12v74l-12 10z" fill="${g}"/>`, schraeg: g => `<path d="M8 62V24l84 34c0 14-4 24-11 33z" fill="${g}"/>`,
  sparren: g => `<path d="M8 72l42-34 42 34-8 18-34-28-34 28z" fill="${g}"/>`, kopf: g => `<path d="M8 8h84v28H8z" fill="${g}"/>`, glatt: () => '',
};
const VEREINSSCHILD = {
  vfb: ['VFB', 'quer'], fcb: ['FCB', 'kopf'], bvb: ['BVB', 'streifen'], rbl: ['RBL', 'schraeg'], tsg: ['TSG', 'sparren'], lev: ['B04', 'halb'], scf: ['SCF', 'schraeg'], sge: ['SGE', 'streifen'], fca: ['FCA', 'halb'],
  m05: ['M05', 'kopf'], fcu: ['FCU', 'quer'], bmg: ['BMG', 'sparren'], hsv: ['HSV', 'halb'], koe: ['KÖLN', 'streifen'], svw: ['SVW', 'schraeg'], s04: ['S04', 'kopf'], sve: ['SVE', 'sparren'], scp: ['SCP', 'quer'],
};
/** Drei Buchstaben für das Schild: Anfangsbuchstaben oder der Anfang des längsten Worts. */
const kuerzel = name => { const w = name.replace(/^1\. /, '').split(/[\s-]+/); return (w.length > 2 ? w.map(x => x[0]).join('') : w.sort((a, b) => b.length - a.length)[0]).slice(0, 3).toUpperCase(); };
function wappen(v) {
  const [f, g] = v.farben, [text, muster] = VEREINSSCHILD[v.id] || [kuerzel(v.name), Object.keys(SCHILDER)[[...v.name].reduce((n, z) => n + z.charCodeAt(0), 0) % 6]], d = 'M8 8h84v50c0 28-20 42-42 52C28 100 8 86 8 58z';
  return `<svg class="wappenbild" viewBox="0 0 100 116" aria-hidden="true"><path d="${d}" fill="${f}"/>${SCHILDER[muster](g)}<path d="${d}" fill="none" stroke="#1b1d24" stroke-width="5"/><text x="50" y="62" text-anchor="middle" font-size="${text.length > 3 ? 25 : 31}" font-weight="800" fill="#fff" stroke="#1b1d24" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${sicher(text)}</text></svg>`;
}

const farbwahl = (farben, art, wert) => `<div class="farben">${farben.map(f => `<button data-setze="${art}" data-wert="${f}" class="${f === wert ? 'an' : ''}" style="background:${f}" aria-label="Farbe" aria-pressed="${f === wert}"></button>`).join('')}</div>`;

/** Editor für einen eigenen Spieler. fertig(id oder null) wird am Ende aufgerufen. */
function spielerBauen(buehne, farben, id, fertig) {
  const alt = eigene[id], s = alt ? JSON.parse(JSON.stringify(alt)) : { name: '', nr: 10, pos: 'S', alter: 17, aussehen: { haut: HAUTFARBEN[1], haar: HAARFARBEN[1], frisur: 'kurz' }, werte: { schuss: 75, dribbling: 75, pass: 70, abwehr: 55, kopfball: 65, tempo: 75, halten: 15 } };
  const sichtbar = () => Object.keys(WERTE).filter(k => s.pos === 'T' ? !['schuss', 'dribbling'].includes(k) : k !== 'halten');
  const rest = () => (s.pos === 'T' ? PUNKTE - 60 : PUNKTE) - sichtbar().reduce((n, k) => n + s.werte[k], 0);
  function angleichen() {                                    // beim Wechsel ins Tor oder heraus passende Startwerte
    if (s.pos === 'T' && s.werte.halten < WERT_MIN) Object.assign(s.werte, { halten: 80, schuss: 30, dribbling: 30, abwehr: 50, kopfball: 50, pass: 65, tempo: 65 });
    if (s.pos !== 'T' && s.werte.halten >= WERT_MIN) Object.assign(s.werte, { halten: 15, schuss: 75, dribbling: 75, pass: 70, abwehr: 55, kopfball: 65, tempo: 75 });
  }
  function male(oben = 0) {
    buehne.innerHTML = `<div class="seite bau"><div><div class="baubild">${gesicht(s.aussehen, farben, s.nr)}</div><p class="bauzahl"><b>${Math.round(mgr.summe(s.werte, s.pos))}</b> Stärke</p>
        <div class="knoepfe"><button class="k rot" data-tun="fertig">Speichern</button><button class="k" data-tun="abbruch">Abbrechen</button>${alt ? '<button class="k" data-tun="weg">Löschen</button>' : ''}</div></div>
      <div><h3>Name und Nummer</h3><div class="einnaehen"><input id="bName" maxlength="18" placeholder="Zum Beispiel ${sicher(profil.name)}" value="${sicher(s.name)}" aria-label="Name"><input id="tNr" inputmode="numeric" maxlength="2" value="${s.nr}" aria-label="Rückennummer"></div>
        <h3>Position</h3><div class="wahl">${['T', 'A', 'M', 'S'].map(p => `<button data-setze="pos" data-wert="${p}" class="${p === s.pos ? 'an' : ''}">${POSITION[p]}</button>`).join('')}</div>
        <h3>Alter</h3><div class="wahl">${[17, 20, 24, 28, 32].map(a => `<button data-setze="alter" data-wert="${a}" class="${a === (s.alter || 18) ? 'an' : ''}">${a}</button>`).join('')}</div><p class="leise">Junge Spieler lernen schneller. Ältere bauen irgendwann ab.</p>
        <h3>Spielwerte</h3><p class="leise">Noch <b>${rest()}</b> Punkte zu verteilen. Fett gedruckt ist, was auf seiner Position zählt.</p>
        ${sichtbar().map(k => `<div class="regler"><span class="${GEWICHT[s.pos][k] ? 'fett' : ''}">${WERTE[k]}</span><button class="k" data-minus="${k}" aria-label="${WERTE[k]} weniger">−</button><span class="balken"><i style="width:${s.werte[k]}%"></i></span><b>${s.werte[k]}</b><button class="k" data-plus="${k}" ${rest() > 0 && s.werte[k] < WERT_MAX ? '' : 'disabled'} aria-label="${WERTE[k]} mehr">+</button></div>`).join('')}
        <h3>Frisur</h3><div class="wahl">${Object.entries(FRISURNAMEN).map(([k, n]) => `<button data-setze="frisur" data-wert="${k}" class="${k === s.aussehen.frisur ? 'an' : ''}">${n}</button>`).join('')}</div>
        <h3>Haarfarbe</h3>${farbwahl(HAARFARBEN, 'haar', s.aussehen.haar)}<h3>Hautfarbe</h3>${farbwahl(HAUTFARBEN, 'haut', s.aussehen.haut)}</div></div>`;
    buehne.firstChild.scrollTop = oben;
    buehne.querySelector('#bName').oninput = e => { s.name = e.target.value; };
    buehne.querySelector('#tNr').onchange = e => { s.nr = klemme(parseInt(e.target.value, 10) || 10, 1, 99); male(buehne.firstChild.scrollTop); };
  }
  buehne.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.plus) s.werte[d.plus] = Math.min(WERT_MAX, s.werte[d.plus] + Math.min(5, rest()));
    else if (d.minus) s.werte[d.minus] = Math.max(WERT_MIN, s.werte[d.minus] - 5);
    else if (d.setze === 'pos') { s.pos = d.wert; angleichen(); }
    else if (d.setze === 'alter') s.alter = +d.wert;
    else if (d.setze) s.aussehen[d.setze] = d.wert;
    else if (d.tun === 'abbruch') return fertig(null);
    else if (d.tun === 'weg') return dialog(`<h2>${sicher(alt.name)} löschen?</h2><p>Er ist dann aus allen Mannschaften weg.</p>`, [['Löschen', () => { delete eigene[id]; eigeneSichern(); fertig(null); }, true], ['Abbrechen']]);
    else if (d.tun === 'fertig') {
      if (!s.name.trim()) return dialog('<h2>Wie heißt er?</h2><p>Gib deinem Spieler noch einen Namen.</p>', [['Verstanden', null, true]]);
      if (rest() < 0) return dialog(`<h2>Zu viele Punkte</h2><p>Nimm noch ${-rest()} Punkte weg.</p>`, [['Verstanden', null, true]]);
      s.name = s.name.trim();
      const neu = id || 'eigen-' + Date.now();
      eigene[neu] = s; eigeneSichern(); ton.tor();
      return fertig(neu);
    }
    ton.klick(); male(buehne.firstChild.scrollTop);
  };
  male();
}

/** Editor für den eigenen Verein. fertig(verein oder null) */
function vereinBauen(buehne, fertig) {
  const v = { id: 'eigen', name: '', farben: ['#1c4fb7', '#ffd21f'] }, alleFarben = Object.values(FARBEN);
  function male() {
    const zeig = { ...v, name: v.name || 'Dein Verein' };
    buehne.innerHTML = `<div class="seite bau"><div><div class="baubild">${wappen(zeig)}</div><p class="bauzahl">${sicher(zeig.name)}</p><div class="knoepfe"><button class="k rot" data-tun="fertig">Verein gründen</button><button class="k" data-tun="abbruch">Abbrechen</button></div></div>
      <div><h3>Name</h3><div class="einnaehen"><input id="bName" maxlength="16" placeholder="Zum Beispiel FC Konrad" value="${sicher(v.name)}" aria-label="Name vom Verein"></div>
        <h3>Erste Farbe</h3>${farbwahl(alleFarben, 0, v.farben[0])}<h3>Zweite Farbe</h3>${farbwahl(alleFarben, 1, v.farben[1])}
        <p class="leise">Dein Verein spielt in der Bundesliga, für Paderborn. Paderborn rutscht in die 2. Bundesliga. Du startest mit 20 zufälligen Spielern und 20 Mio. in der Kasse. Der VfB ist dann dein Gegner!</p></div></div>`;
    const feld = buehne.querySelector('#bName');
    feld.oninput = () => { v.name = feld.value; const z = { ...v, name: v.name.trim() || 'Dein Verein' }; buehne.querySelector('.baubild').innerHTML = wappen(z); buehne.querySelector('.bauzahl').textContent = z.name; };
  }
  buehne.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.setze) { v.farben[b.dataset.setze] = b.dataset.wert; ton.klick(); male(); }
    else if (b.dataset.tun === 'abbruch') fertig(null);
    else if (b.dataset.tun === 'fertig') {
      if (!v.name.trim()) return dialog('<h2>Wie heißt dein Verein?</h2><p>Gib ihm noch einen Namen.</p>', [['Verstanden', null, true]]);
      v.name = v.name.trim(); ton.tor(); fertig(v);
    }
  };
  male();
}
