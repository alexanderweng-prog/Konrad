'use strict';
// VfB-Manager: kaufen, aufstellen, zuschauen. Spieltag für Spieltag durch die Saison.

const FORMATIONEN = {
  '4-4-2': 'T A A A A M M M M S S', '4-3-3': 'T A A A A M M M S S S', '4-5-1': 'T A A A A M M M M M S',
  '3-5-2': 'T A A A M M M M M S S', '3-4-3': 'T A A A M M M M S S S',
};
const TAKTIK = { defensiv: [-4, 5], ausgeglichen: [0, 0], offensiv: [5, -4] };

const mgr = {
  wert: s => Math.round(25 * 1.13 ** (s.staerke - 50)) / 100,       // Marktwert in Mio.
  geld: x => `${x.toFixed(1).replace('.', ',')} Mio.`,

  neueSaison(alt) {
    const vorher = alt || { kader: vereine.vfb.spieler.map(s => s.id), geld: 10, saison: 0, titel: 0, form: {} };
    const st = { ...vorher, saison: vorher.saison + 1, tag: 0, formation: vorher.formation || '4-4-2', taktik: vorher.taktik || 'ausgeglichen', fit: {}, elf: [], markt: [], ergebnisse: [], letzte: null };
    st.tabelle = Object.fromEntries(ligen[0].vereine.map(v => [v.id, { sp: 0, pkt: 0, tore: 0, gegen: 0 }]));
    st.plan = mgr.spielplan(mische(ligen[0].vereine.map(v => v.id)));
    mgr.beste(st); mgr.neuerMarkt(st);
    return st;
  },
  /** Jeder gegen jeden, Hin- und Rückrunde (Kreisverfahren). */
  spielplan(ids) {
    const n = ids.length, runden = [];
    for (let r = 0; r < n - 1; r++) {
      const kreis = [ids[0], ...ids.slice(1).map((_, i, a) => a[(i + r) % a.length])];
      runden.push(Array.from({ length: n / 2 }, (_, i) => (r + i) % 2 ? [kreis[i], kreis[n - 1 - i]] : [kreis[n - 1 - i], kreis[i]]));
    }
    return [...runden, ...runden.map(t => t.map(([a, b]) => [b, a]))];
  },
  fit: (st, id) => st.fit[id] ?? 100,
  /** Stärke eines Spielers auf einer Position, mit Fitness. */
  leistung(st, id, platz) {
    const s = spieler[id], fremd = s.pos === platz ? 0 : platz === 'T' || s.pos === 'T' ? 35 : 8;
    return (s.staerke - fremd) * (.8 + .2 * mgr.fit(st, id) / 100);
  },
  beste(st) {
    const frei = new Set(st.kader);
    st.elf = FORMATIONEN[st.formation].split(' ').map(platz => {
      const id = [...frei].sort((a, b) => mgr.leistung(st, b, platz) - mgr.leistung(st, a, platz))[0];
      frei.delete(id);
      return id;
    });
  },
  neuerMarkt(st) {
    const drin = new Set(st.kader), alle = Object.values(spieler).filter(s => !drin.has(s.id));
    const bezahlbar = mische(alle.filter(s => mgr.wert(s) <= st.geld)).sort((a, b) => b.staerke - a.staerke);
    // ein paar bezahlbare gute, dazu zufällige aus der ganzen Liga
    st.markt = [...new Set([...mische(bezahlbar.slice(0, 40)).slice(0, 4), ...mische(alle.filter(s => s.staerke > 68)).slice(0, 5)].map(s => s.id))];
  },
  teamwert(st, v) {
    if (v !== 'vfb') { const w = 61 + vereine[v].tab[0] * .45; return [w, w]; }
    const plaetze = FORMATIONEN[st.formation].split(' '), [ta, td] = TAKTIK[st.taktik];
    const summe = gew => { let s = 0, g = 0; st.elf.forEach((id, i) => { const w = gew[plaetze[i]]; s += mgr.leistung(st, id, plaetze[i]) * w; g += w; }); return s / g; };
    const zahl = p => plaetze.filter(x => x === p).length;
    return [summe({ T: 0, A: .4, M: 1, S: 1.6 }) + ta + (zahl('S') - 2) * 1.5 - 4, summe({ T: 2, A: 1.5, M: .8, S: .1 }) + td + (zahl('A') - 4) * 1.5 - 4];
  },
  poisson(l) { let k = 0, p = Math.exp(-l); for (let s = p, u = Math.random(); u > s && k < 9;) { k++; p *= l / k; s += p; } return k; },
  spiele(st, heim, gast) {
    const [ha, hd] = mgr.teamwert(st, heim), [ga, gd] = mgr.teamwert(st, gast);
    return [mgr.poisson(1.6 * Math.exp((ha - gd) / 16)), mgr.poisson(1.3 * Math.exp((ga - hd) / 16))];
  },
  /** Spielt den ganzen Spieltag und bucht Tabelle, Fitness und Geld. Gibt das VfB-Spiel zurück. */
  spieltag(st) {
    let unser;
    st.ergebnisse = st.plan[st.tag].map(([h, g]) => {
      const [a, b] = mgr.spiele(st, h, g);
      const buche = (v, t, k) => { const z = st.tabelle[v]; z.sp++; z.tore += t; z.gegen += k; z.pkt += t > k ? 3 : t === k ? 1 : 0; };
      buche(h, a, b); buche(g, b, a);
      if (h === 'vfb' || g === 'vfb') unser = { h, g, a, b };
      return [h, g, a, b];
    });
    const heim = unser.h === 'vfb', wir = heim ? unser.a : unser.b, die = heim ? unser.b : unser.a;
    unser.praemie = (heim ? .9 : .4) + (wir > die ? .9 : wir === die ? .3 : 0);
    st.geld += unser.praemie;
    st.kader.forEach(id => { st.fit[id] = klemme(mgr.fit(st, id) + (st.elf.includes(id) ? -ganz(5, 11) : 16), 35, 100); });
    st.tag++;
    mgr.neuerMarkt(st);
    return { ...unser, wir, die, heim };
  },
  rangliste: st => Object.entries(st.tabelle).map(([id, z]) => ({ id, name: vereine[id].name, wir: id === 'vfb', ...z }))
    .sort((a, b) => b.pkt - a.pkt || (b.tore - b.gegen) - (a.tore - a.gegen) || b.tore - a.tore).map((z, i) => ({ ...z, platz: i + 1 })),
};

spiele.manager = {
  titel: 'VfB-Manager', von: 'spielen',
  kurz: () => { const st = speicher.lies('manager', null); return st ? `Platz ${mgr.rangliste(st).find(z => z.wir).platz}` : ''; },
  start(buehne) {
    let st = speicher.lies('manager', null), seite = 'elf', platz = null, uhr = null;
    if (!st || !st.kader.every(id => spieler[id])) st = mgr.neueSaison();
    const sichern = () => speicher.schreib('manager', st);
    const rand = { T: [50, 91], A: 73, M: 45, S: 16 };

    const balken = id => { const f = mgr.fit(st, id); return `<span class="balken" title="Fitness"><i class="${f < 65 ? 'm' : ''}" style="width:${f}%"></i></span>`; };
    const zeile = (id, extra = '', attr = '') => { const s = spieler[id]; return `<button class="reihe" ${attr}="${id}"><span class="minifoto">${portrait(s)}</span><span class="n">${sicher(s.name)}<small>${POSITION[s.pos]}${extra}</small></span>${balken(id)}<span class="s">${s.staerke}</span></button>`; };

    const seiten = {
      elf() {
        const pl = FORMATIONEN[st.formation].split(' '), je = {}, zahl = p => pl.filter(x => x === p).length;
        const plaetze = pl.map((p, i) => {
          je[p] = (je[p] || 0) + 1;
          const x = je[p] / (zahl(p) + 1) * 100, y = p === 'T' ? rand.T[1] : rand[p] + (zahl(p) > 3 && (je[p] === 1 || je[p] === zahl(p)) ? -5 : 0), s = spieler[st.elf[i]];
          return `<button class="pos ${s.pos !== p ? 'falsch' : ''} ${platz === i ? 'an' : ''}" style="left:${zahl(p) > 3 ? 50 + (x - 50) * 1.3 : x}%;top:${y}%" data-platz="${i}"><i>${portrait(s)}</i>${sicher(nachname(s))}</button>`;
        }).join('');
        const bank = st.kader.filter(id => !st.elf.includes(id)).sort((a, b) => 'TAMSX'.indexOf(spieler[a].pos) - 'TAMSX'.indexOf(spieler[b].pos) || spieler[b].staerke - spieler[a].staerke);
        const auswahl = platz === null ? bank : [...bank].sort((a, b) => mgr.leistung(st, b, pl[platz]) - mgr.leistung(st, a, pl[platz]));
        const drauf = platz === null ? '' : zeile(st.elf[platz], ', spielt gerade', 'data-x');
        return `<div class="elf"><div class="platz">${plaetze}</div><div class="bank">
          <div class="wahl">${Object.keys(FORMATIONEN).map(f => `<button data-form="${f}" class="${f === st.formation ? 'an' : ''}">${f}</button>`).join('')}</div>
          <div class="wahl">${Object.keys(TAKTIK).map(t => `<button data-taktik="${t}" class="${t === st.taktik ? 'an' : ''}">${t}</button>`).join('')}<button data-tun="beste">Beste Elf</button></div>
          ${drauf}<h3>${platz === null ? 'Bank' : `Wer spielt ${{ T: 'im Tor', A: 'in der Abwehr', M: 'im Mittelfeld', S: 'im Sturm' }[pl[platz]]}?`}</h3>${platz === null ? '<p class="leise">Tipp auf dem Feld einen Spieler an, um ihn zu wechseln. Gelb heißt: falsche Position.</p>' : ''}
          ${auswahl.map(id => zeile(id, '', platz === null ? 'data-x' : 'data-rein')).join('')}</div></div>`;
      },
      markt() {
        const tausch = Math.floor(profil.muenzen / 50);
        return `<div class="zwei"><div><h3>Kaufen</h3><p class="leise">Du hast ${mgr.geld(st.geld)} Nach jedem Spieltag gibt es neue Angebote.</p>${st.markt.map(id => zeile(id, `, ${spieler[id].verein.name}, ${mgr.geld(mgr.wert(spieler[id]))}`, 'data-kauf')).join('')}
          <div class="wahl" style="margin-top:14px"><button data-tun="muenzen" ${tausch ? '' : 'disabled'}>50 Münzen in 1 Mio. tauschen (du hast ${profil.muenzen})</button></div></div>
          <div><h3>Verkaufen</h3><p class="leise">Du bekommst 80 % vom Marktwert.</p>${[...st.kader].sort((a, b) => spieler[b].staerke - spieler[a].staerke).map(id => zeile(id, `, ${mgr.geld(mgr.wert(spieler[id]) * .8)}`, 'data-verkauf')).join('')}</div></div>`;
      },
      tabelle: () => `<div class="zwei"><div><h3>Deine Saison</h3>${tabellenHtml(mgr.rangliste(st), true)}</div><div><h3>${st.tag ? `Ergebnisse vom ${st.tag}. Spieltag` : 'Noch kein Spieltag gespielt'}</h3>${st.ergebnisse.map(([h, g, a, b]) => `<div class="partie${h === 'vfb' || g === 'vfb' ? ' wir' : ''}"><span>${vereine[h].name}</span><b>${a}:${b}</b><span>${vereine[g].name}</span></div>`).join('')}</div></div>`,
    };
    function male() {
      const bank = buehne.querySelector('.mgin'), oben = bank ? bank.scrollTop : 0;
      const fertig = st.tag >= st.plan.length, [h, g] = fertig ? [] : st.plan[st.tag].find(p => p.includes('vfb'));
      $('info').textContent = `Saison ${st.saison}, Kasse ${mgr.geld(st.geld)}`;
      buehne.innerHTML = `<div class="mg"><div class="reiter">${[['elf', 'Aufstellung'], ['markt', 'Transfers'], ['tabelle', 'Tabelle']].map(([k, n]) => `<button data-seite="${k}" class="${k === seite ? 'an' : ''}">${n}</button>`).join('')}
        <button class="k" data-tun="anpfiff">${fertig ? 'Saison abschließen' : `${st.tag + 1}. Spieltag: ${h === 'vfb' ? `${vereine[g].name} zu Hause` : `in ${vereine[h].name}`} anpfeifen`}</button></div><div class="mgin">${seiten[seite]()}</div></div>`;
      buehne.querySelector('.mgin').scrollTop = oben;
      fotosLaden(buehne);
    }

    function ticker(sp) {
      const ereignisse = [];
      const tore = [...Array(sp.a).fill('h'), ...Array(sp.b).fill('g')].map(s => ({ min: ganz(2, 90), s }));
      const pl = FORMATIONEN[st.formation].split(' ');
      const schuetze = () => { const i = eins([...st.elf.keys()].flatMap(i => Array({ T: 0, A: 1, M: 3, S: 6 }[pl[i]]).fill(i))); return spieler[st.elf[i]]; };
      const dort = vereine[sp.heim ? sp.g : sp.h], ihr = dort.spieler.filter(s => 'MS'.includes(s.pos));
      tore.forEach(t => { const wir = (t.s === 'h') === sp.heim, wer = wir ? schuetze() : eins(ihr); ereignisse.push({ min: t.min, tor: t.s, wer, text: `Tor für ${wir ? 'den VfB' : dort.name}! ${wer.name} trifft.` }); });
      const farbe = [() => `${schuetze().name} zieht ab, knapp drüber.`, () => 'Ecke für den VfB, die Abwehr klärt.', () => `Starke Parade von ${spieler[st.elf[0]].name}.`, () => `${eins(ihr).name} schießt an den Pfosten.`, () => 'Die Kurve singt.', () => `Gelbe Karte für ${eins(ihr).name}.`, () => `${schuetze().name} mit einem Hackentrick. Das Stadion tobt.`, () => 'Ein Hund läuft aufs Feld. Er ist schneller als alle anderen.', () => `${dort.name} drückt jetzt.`];
      mische(farbe).slice(0, 7).forEach(f => ereignisse.push({ min: ganz(1, 90), text: f() }));
      ereignisse.push({ min: 45.5, text: 'Halbzeit.' }, { min: 91, text: 'Abpfiff!', ende: true });
      ereignisse.sort((x, y) => x.min - y.min);

      const el = document.createElement('div');
      el.className = 'ticker';
      el.innerHTML = `<div class="stand"><span>${vereine[sp.h].name}</span><b>0:0</b><span>${vereine[sp.g].name}</span></div><p class="minute">Anpfiff</p><div class="zeilen"></div><button class="k">Direkt zum Abpfiff</button>`;
      buehne.append(el);
      const [stand, min, zeilen, knopf] = ['.stand b', '.minute', '.zeilen', '.k'].map(s => el.querySelector(s));
      const t = { h: 0, g: 0 };
      ton.pfiff();
      const weiter = () => {
        const e = ereignisse.shift();
        if (e.tor) { t[e.tor]++; stand.textContent = `${t.h}:${t.g}`; (e.tor === 'h') === sp.heim ? ton.tor() : ton.daneben(); }
        min.textContent = e.min === 45.5 ? 'Halbzeit' : e.ende ? 'Schluss' : `${e.min}. Minute`;
        const p = document.createElement('p');
        if (e.tor) p.className = 'tor';
        p.textContent = `${e.min % 1 || e.ende ? '' : e.min + '. '}${e.text}`;
        if (e.wer) { p.insertAdjacentHTML('afterbegin', `<span class="minifoto">${portrait(e.wer)}</span>`); fotosLaden(p); }
        zeilen.prepend(p);
        if (!e.ende) return;
        clearInterval(uhr); ton.pfiff();
        const z = document.createElement('p');
        z.textContent = `${sp.wir > sp.die ? 'Sieg!' : sp.wir === sp.die ? 'Unentschieden.' : 'Niederlage.'} ${mgr.geld(sp.praemie)} für die Kasse. Der VfB steht auf Platz ${mgr.rangliste(st).find(x => x.wir).platz}.`;
        zeilen.prepend(z);
        knopf.textContent = 'Weiter'; knopf.className = 'k rot'; knopf.onclick = () => { seite = 'tabelle'; male(); };
      };
      uhr = setInterval(() => { if ($('dialog').hidden) weiter(); }, 1150);
      knopf.onclick = () => { clearInterval(uhr); while (ereignisse.length) weiter(); };
    }

    function abschluss() {
      const p = mgr.rangliste(st).find(z => z.wir).platz, praemie = Math.max(3, 21 - p);
      if (p === 1) st.titel++;
      const text = p === 1 ? 'Deutscher Meister! Die Schale kommt nach Stuttgart.' : p <= 4 ? 'Das reicht für die Champions League.' : p <= 6 ? 'Der VfB spielt nächstes Jahr europäisch.' : p <= 15 ? 'Klasse gehalten.' : 'Das war knapp. Der Vorstand gibt dir noch eine Chance.';
      dialog(`<h2>Platz ${p}</h2><p>${text}</p><p>Für die neue Saison bekommst du ${praemie} Mio.</p>`, [['Neue Saison', () => { st.geld += praemie; st = mgr.neueSaison(st); seite = 'elf'; platz = null; sichern(); male(); }, true]]);
    }

    buehne.onclick = e => {
      const b = e.target.closest('button');
      if (!b || !buehne.querySelector('.mg') || b.closest('.ticker')) return;
      const d = b.dataset;
      if (d.seite) { seite = d.seite; platz = null; buehne.querySelector('.mgin').scrollTop = 0; }
      else if (d.platz) platz = platz === +d.platz ? null : +d.platz;
      else if (d.rein) { st.elf[platz] = d.rein; platz = null; }
      else if (d.form) { st.formation = d.form; platz = null; mgr.beste(st); }
      else if (d.taktik) st.taktik = d.taktik;
      else if (d.tun === 'beste') { mgr.beste(st); platz = null; }
      else if (d.tun === 'muenzen') { profil.muenzen -= 50; st.geld += 1; profilSichern(); }
      else if (d.kauf) {
        const s = spieler[d.kauf], w = mgr.wert(s);
        if (w > st.geld) return dialog(`<h2>Zu teuer</h2><p>${sicher(s.name)} kostet ${mgr.geld(w)} Du hast ${mgr.geld(st.geld)}</p>`, [['Verstanden', null, true]]);
        return dialog(`<h2>${sicher(s.name)} kaufen?</h2><p>${POSITION[s.pos]}, Stärke ${s.staerke}, kostet ${mgr.geld(w)}</p>`, [['Kaufen', () => { st.geld -= w; st.kader.push(s.id); st.markt = st.markt.filter(i => i !== s.id); sichern(); male(); }, true], ['Abbrechen']]);
      } else if (d.verkauf) {
        const s = spieler[d.verkauf], w = mgr.wert(s) * .8;
        const rest = st.kader.filter(i => i !== s.id);
        if (rest.length < 14 || !rest.some(i => spieler[i].pos === 'T')) return dialog('<h2>Geht nicht</h2><p>Du brauchst mindestens 14 Spieler und einen Torwart.</p>', [['Verstanden', null, true]]);
        return dialog(`<h2>${sicher(s.name)} verkaufen?</h2><p>Du bekommst ${mgr.geld(w)}</p>`, [['Verkaufen', () => { st.geld += w; st.kader = rest; if (st.elf.includes(s.id)) mgr.beste(st); sichern(); male(); }, true], ['Abbrechen']]);
      } else if (d.tun === 'anpfiff') {
        if (st.tag >= st.plan.length) return abschluss();
        const sp = mgr.spieltag(st); sichern(); return ticker(sp);
      } else return;
      sichern(); male();
    };
    male();
    return () => { clearInterval(uhr); buehne.onclick = null; };
  },
};
