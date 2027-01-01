'use strict';
// Duell: zwei Manager-Teams gegeneinander. Zu zweit an einem Gerät oder weit weg mit Codes, ganz ohne Server.
// Beide Codes ergeben zusammen den Startwert der Zufallszahlen, darum sieht jeder dasselbe Spiel.

const duell = {
  /** Spielstand eines Vereins als Kopie mit ausgeruhten Spielern; ohne Spielstand die Mannschaft vom Saisonstart. */
  stand(verein) {
    const da = standLesen(verein), st = da ? mgr.auffrischen(da) : mgr.neu(verein);
    return { ...st, fit: {}, laune: {}, verletzt: {} };
  },
  /** Alles, was ein Spiel braucht: elf = [Spielerkürzel oder Name, Stärke auf seinem Platz]. */
  mannschaft(st) {
    const v = mgr.verein(st, st.verein), plaetze = FORMATIONEN[st.formation].split(' ');
    return { id: v.id, name: v.id === 'vfb' ? 'VfB Stuttgart' : v.name, farben: v.farben, formation: st.formation, taktik: st.taktik, elf: st.elf.map((id, i) => [spieler[id] ? id : mgr.spieler(st, id).name, Math.round(mgr.staerkeAuf(st, id, plaetze[i]))]) };
  },

  // ---------- Code ----------
  packe(m) {
    const roh = JSON.stringify([1, m.id, m.name, m.farben, Object.keys(FORMATIONEN).indexOf(m.formation), Object.keys(TAKTIK).indexOf(m.taktik), ganz(0, 1e9), m.elf]);
    return 'DUELL-' + btoa(String.fromCharCode(...new TextEncoder().encode(roh))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  finde: text => (String(text).match(/DUELL-[\w-]+/) || [null])[0],
  /** Liest einen Code. Er kommt von außen, darum wird jeder Wert geprüft. Ungültig: null. */
  lies(code) {
    try {
      const roh = atob(code.slice(6).replace(/-/g, '+').replace(/_/g, '/'));
      const [art, id, name, farben, f, t, , elf] = JSON.parse(new TextDecoder().decode(Uint8Array.from(roh, z => z.charCodeAt(0))));
      const m = { id: vereine[id] ? id : 'eigen', name: String(name).slice(0, 16), farben: farben.slice(0, 2), formation: Object.keys(FORMATIONEN)[f], taktik: Object.keys(TAKTIK)[t], elf: elf.map(([n, s]) => [String(n).slice(0, 60), klemme(Math.round(+s), 5, 99)]) };
      const passt = art === 1 && m.name && m.formation && m.taktik && m.elf.length === 11 && m.elf.every(([, s]) => s > 0) && m.farben.length === 2 && m.farben.every(x => /^#[0-9a-f]{6}$/i.test(x));
      return passt ? m : null;
    } catch { return null; }
  },
  /** Zufallszahlen, die mit demselben Text immer gleich sind (mulberry32). */
  wuerfel(text) {
    let a = [...text].reduce((h, z) => Math.imul(h ^ z.charCodeAt(0), 16777619) >>> 0, 2166136261);
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  },

  // ---------- Spiel ----------
  /** Ereignisse einer Halbzeit (von = 1 oder 46). Kein Heimvorteil. */
  halbzeit(h, g, von, rnd = Math.random) {
    const kraft = m => mgr.kraft(m.formation, m.taktik, m.elf.map(e => e[1])), [ha, hd] = kraft(h), [ga, gd] = kraft(g);
    const minute = () => von + Math.floor(rnd() * 45), nimm = liste => liste[Math.floor(rnd() * liste.length)];
    const wer = m => {
      const pl = FORMATIONEN[m.formation].split(' '), lose = m.elf.map(([, s], i) => ({ T: 0, A: 1, M: 3, S: 6 })[pl[i]] * s);
      let r = rnd() * lose.reduce((a, b) => a + b, 0), i = 0;
      while (i < 10 && (r -= lose[i]) > 0) i++;
      return spieler[m.elf[i][0]] || { name: m.elf[i][0] };
    };
    const tore = (s, m, l) => Array.from({ length: mgr.poisson(l, rnd()) }, () => { const w = wer(m); return { min: minute(), tor: s, wer: w.id ? w : null, text: `Tor für ${m.name}! ${w.name} trifft.` }; });
    const liste = [...tore('h', h, .725 * Math.exp((ha - gd) / 16)), ...tore('g', g, .725 * Math.exp((ga - hd) / 16))];
    const torwart = m => (spieler[m.elf[0][0]] || { name: m.elf[0][0] }).name;
    const farbe = [m => `${wer(m).name} zieht ab, knapp drüber.`, m => `Starke Parade von ${torwart(m)}.`, m => `${wer(m).name} schießt an den Pfosten.`, m => `${m.name} drückt jetzt.`, m => `Ecke für ${m.name}, die Abwehr klärt.`, m => `${wer(m).name} mit einem Hackentrick. Das Stadion tobt.`, () => 'Ein Hund läuft aufs Feld. Er ist schneller als alle anderen.'];
    for (let i = 0; i < 4; i++) { const f = farbe.splice(Math.floor(rnd() * farbe.length), 1)[0]; liste.push({ min: minute(), text: f(nimm([h, g])) }); }
    return liste;
  },
  /** Bilanz: gegner -> [Siege, Unentschieden, Niederlagen]; nr verhindert, dass dasselbe Codeduell doppelt zählt. */
  buche(gegner, wir, die, nr) {
    const d = speicher.lies('duelle', { bilanz: {}, gespielt: [] }), b = d.bilanz[gegner] ||= [0, 0, 0];
    if (!nr || !d.gespielt.includes(nr)) b[wir > die ? 0 : wir === die ? 1 : 2]++;
    if (nr) d.gespielt = [...d.gespielt.filter(x => x !== nr), nr].slice(-60);
    speicher.schreib('duelle', d);
    return b;
  },
};
const bilanzText = ([s, u, n]) => `${s} ${s === 1 ? 'Sieg' : 'Siege'}, ${u} unentschieden, ${n} ${n === 1 ? 'Niederlage' : 'Niederlagen'}`;

spiele.duell = {
  titel: 'Duell', von: 'manager',
  start(buehne) {
    let stopp = null;
    const mein = speicher.lies('duell-code', { verein: null });             // { verein, code }: gilt, bis ein neuer gemacht wird
    const auswahl = (gewaehlt, attr) => `<select ${attr}>${[...(standLesen('eigen') ? [{ id: 'eigen', name: standLesen('eigen').eigen.name }] : []), ...zurWahl(), ...Object.values(vereine).filter(v => !LIGEN.bl1.vereine.includes(v.id) && standLesen(v.id))].map(v => `<option value="${v.id}" ${v.id === gewaehlt ? 'selected' : ''}>${sicher(v.name)}${standLesen(v.id) ? ' (dein Spielstand)' : ''}</option>`).join('')}</select>`;
    const kopf = m => `<div class="duellteam">${logo(m)}<div><b>${sicher(m.name)}</b><small>Stärke ${Math.round(m.elf.reduce((n, e) => n + e[1], 0) / 11)}</small></div></div>`;
    const knoepfe = (st, i) => `<div class="wahl">${Object.keys(FORMATIONEN).map(f => `<button data-form="${f}" data-wer="${i}" class="${f === st.formation ? 'an' : ''}">${f}</button>`).join('')}</div><div class="wahl">${Object.keys(TAKTIK).map(t => `<button data-taktik="${t}" data-wer="${i}" class="${t === st.taktik ? 'an' : ''}">${t}</button>`).join('')}</div>`;
    /** Formation oder Taktik umstellen; true, wenn etwas geändert wurde. */
    const stelleUm = (staende, d) => {
      const st = staende[d.wer];
      if (d.form) { st.formation = d.form; mgr.beste(st); } else if (d.taktik) st.taktik = d.taktik; else return false;
      ton.klick();
      return true;
    };

    function menue() {
      const d = speicher.lies('duelle', { bilanz: {} }), bilanz = Object.entries(d.bilanz);
      buehne.innerHTML = `<div class="seite zwei duell"><div><h2>Zu zweit</h2><p>Ihr sitzt am selben iPad. Jeder sucht sich ein Team aus.</p><button class="k rot" data-tun="zuzweit">Zu zweit spielen</button>
          ${bilanz.length ? `<h3>Deine Bilanz</h3>${bilanz.map(([n, b]) => `<p><b>Gegen ${sicher(n)}</b><br>${bilanzText(b)}</p>`).join('')}` : ''}</div>
        <div><h2>Mit Code</h2><p>Dein Gegner ist woanders? Schickt euch gegenseitig eure Codes.</p>
          <h3>1. Dein Code</h3>${auswahl(mein.verein || speicher.lies('manager-zuletzt', 'vfb'), 'id="dTeam" aria-label="Dein Team"')}
          <div id="dMein"></div>
          <h3>2. Code vom Gegner</h3><textarea id="dGegner" rows="3" placeholder="Hier einfügen" aria-label="Code vom Gegner" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>
          <button class="k rot" data-tun="codeduell">Anpfiff</button></div></div>`;
      zeigeCode();
      buehne.onchange = e => { if (e.target.id === 'dTeam') { delete mein.code; zeigeCode(); } };
      buehne.onclick = e => {
        const tun = (e.target.closest('[data-tun]') || { dataset: {} }).dataset.tun;
        if (!tun) return;
        ton.klick();
        if (tun === 'zuzweit') zuZweit();
        else if (tun === 'neu') { mein.verein = $('dTeam').value; mein.code = duell.packe(duell.mannschaft(duell.stand(mein.verein))); speicher.schreib('duell-code', mein); zeigeCode(); }
        else if (tun === 'kopieren') kopiere(e.target);
        else if (tun === 'teilen') navigator.share({ text: nachricht() }).catch(() => { /* abgebrochen */ });
        else if (tun === 'codeduell') codeDuell();
      };
    }
    const nachricht = () => `Spiel gegen mein Team ${duell.lies(mein.code).name}! Kopier diesen Code in Anpfiff unter Liga-Manager, Duell: ${mein.code}`;
    function zeigeCode() {
      $('dMein').innerHTML = mein.code
        ? `${kopf(duell.lies(mein.code))}<textarea id="dCode" rows="2" readonly aria-label="Dein Code">${mein.code}</textarea><div class="wahl"><button data-tun="kopieren">Code kopieren</button>${navigator.share ? '<button data-tun="teilen">Verschicken</button>' : ''}<button data-tun="neu">Neuer Code</button></div><p class="leise">Dein Team ist jetzt stärker, oder ihr wollt noch ein Spiel? Dann mach einen neuen Code.</p>`
        : '<div class="wahl" style="margin-top:10px"><button data-tun="neu">Code machen</button></div>';
    }
    async function kopiere(knopf) {
      try { await navigator.clipboard.writeText(nachricht()); knopf.textContent = 'Kopiert'; }
      catch { $('dCode').select(); knopf.textContent = 'Jetzt „Kopieren“ antippen'; }
    }

    function codeDuell() {
      const melde = (titel, text) => dialog(`<h2>${titel}</h2><p>${text}</p>`, [['Verstanden', null, true]]);
      if (!mein.code) return melde('Dein Code fehlt', 'Tipp zuerst auf <b>Code machen</b> und schick ihn deinem Gegner.');
      const ihrer = duell.finde($('dGegner').value), sie = ihrer && duell.lies(ihrer);
      if (!sie) return melde('Der Code stimmt nicht', 'Kopier die ganze Nachricht von deinem Gegner und füg sie hier ein.');
      if (ihrer === mein.code) return melde('Das ist dein eigener Code', 'Du brauchst den Code von deinem Gegner.');
      // Für beide gleich: Wer Heimteam ist und wie das Spiel läuft, hängt nur von den zwei Codes ab
      const codes = [mein.code, ihrer].sort(), [h, g] = codes.map(duell.lies), rnd = duell.wuerfel(codes.join('+')), heim = codes[0] === mein.code;
      stopp = liveticker(buehne, {
        kopf: 'Duell', heim: h.name, gast: g.name, jubel: e => (e.tor === 'h') === heim,
        ereignisse: [...duell.halbzeit(h, g, 1, rnd), { min: 45.5, text: 'Halbzeit.' }, ...duell.halbzeit(h, g, 46, rnd), { min: 91, text: 'Abpfiff!', ende: true }],
        abpfiff(melde, knopf, t) {
          const [wir, die] = heim ? [t.h, t.g] : [t.g, t.h], b = duell.buche(sie.name, wir, die, String(Math.floor(duell.wuerfel(codes.join())() * 1e9)));
          melde(`${wir > die ? 'Du gewinnst das Duell!' : wir === die ? 'Unentschieden.' : `${sie.name} gewinnt das Duell.`} Gegen ${sie.name}: ${bilanzText(b)}.`);
          melde('Dein Gegner sieht dasselbe Spiel, wenn er eure Codes eingibt.');
          knopf.onclick = menue;
        },
      });
    }

    // ---------- Zu zweit an einem Gerät ----------
    function zuZweit() {
      const alt = speicher.lies('duell-zweit', { namen: [profil.name, ''], vereine: [speicher.lies('manager-zuletzt', 'vfb'), 'fcb'] });
      const namen = [...alt.namen], staende = alt.vereine.map(v => duell.stand(v === 'eigen' && !standLesen('eigen') ? 'vfb' : v));
      const rufname = i => namen[i].trim() || `Spieler ${i + 1}`;
      const seite = i => `<div><input id="dName${i}" maxlength="14" value="${sicher(namen[i])}" placeholder="Spieler ${i + 1}" aria-label="Name von Spieler ${i + 1}">${auswahl(staende[i].verein, `data-team="${i}" aria-label="Team von Spieler ${i + 1}"`)}${kopf(duell.mannschaft(staende[i]))}${knoepfe(staende[i], i)}</div>`;
      const male = () => { buehne.innerHTML = `<div class="seite duell"><div class="zwei">${seite(0)}${seite(1)}</div><div class="knoepfe"><button class="k rot" data-tun="los">Anpfiff</button><button class="k" data-tun="zurueck">Zurück</button></div></div>`; };
      buehne.oninput = e => { const i = ['dName0', 'dName1'].indexOf(e.target.id); if (i >= 0) namen[i] = e.target.value; };
      buehne.onchange = e => { if (e.target.dataset.team) { staende[e.target.dataset.team] = duell.stand(e.target.value); male(); } };
      buehne.onclick = e => {
        const b = e.target.closest('button');
        if (!b || b.closest('.ticker')) return;
        if (stelleUm(staende, b.dataset)) return male();
        if (b.dataset.tun === 'zurueck') menue();
        if (b.dataset.tun === 'los') { speicher.schreib('duell-zweit', { namen, vereine: staende.map(s => s.verein) }); spiele2(staende, rufname, male); }
      };
      male();
    }
    function spiele2(staende, rufname, fertig) {
      const teams = () => staende.map((st, i) => ({ ...duell.mannschaft(st), name: rufname(i) }));
      const pause = weiter => {
        const el = document.createElement('div');
        el.className = 'halbzeit duell';
        const male = () => { el.innerHTML = `<h2>Halbzeit: Wollt ihr umstellen?</h2><div class="zwei">${[0, 1].map(i => `<div><h3>${sicher(rufname(i))}</h3>${knoepfe(staende[i], i)}</div>`).join('')}</div><button class="k rot">2. Halbzeit</button>`; };
        el.onclick = e => {
          e.stopPropagation();
          const b = e.target.closest('button');
          if (!b) return;
          if (stelleUm(staende, b.dataset)) return male();
          el.remove(); weiter([...duell.halbzeit(...teams(), 46), { min: 91, text: 'Abpfiff!', ende: true }]);
        };
        male(); buehne.querySelector('.ticker').append(el);
      };
      stopp = liveticker(buehne, {
        kopf: teams().map((_, i) => mgr.verein(staende[i], staende[i].verein).name).join(' gegen '), heim: rufname(0), gast: rufname(1), jubel: () => true,
        ereignisse: [...duell.halbzeit(...teams(), 1), { min: 45.5, text: 'Halbzeit.', pause }],
        abpfiff(melde, knopf, t) {
          const b = duell.buche(rufname(1), t.h, t.g);
          melde(`${t.h === t.g ? 'Unentschieden.' : `${rufname(t.h > t.g ? 0 : 1)} gewinnt das Duell!`} ${rufname(0)} gegen ${rufname(1)}: ${bilanzText(b)}.`);
          knopf.onclick = fertig;
        },
      });
    }

    menue();
    return () => { if (stopp) stopp(); buehne.onclick = buehne.onchange = buehne.oninput = null; };
  },
};
