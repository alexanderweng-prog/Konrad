'use strict';
// Liga-Manager, Teil 4: Bedienung. Aufstellen (auch mit Ziehen), Kader und Training, Transfers, Tabelle, Europapokal, Liveticker.

/** Jeder Verein hat seinen eigenen Spielstand. */
const standKey = verein => verein === 'vfb' ? 'manager' : `manager-${verein}`;
const standLesen = verein => speicher.lies(standKey(verein), null);
/** Alle Bundesligisten: der VfB zuerst, dann nach der Tabelle 2025/26. */
const zurWahl = () => [...ligen[0].vereine].sort((a, b) => (b.id === 'vfb') - (a.id === 'vfb') || a.vorjahr[0] - b.vorjahr[0]);
const sterne = v => 1 + [30, 40, 55, 70].filter(p => v.vorjahr[1] >= p).length;
const logoPfad = id => `bilder/wappen/${id}.png`;
/** Vereinswappen; fehlt das Bild oder ist es ein eigener Verein, kommt das gezeichnete Schild. */
const logo = v => vereine[v.id] ? `<img src="${logoPfad(v.id)}" alt="" onerror="this.outerHTML=wappen(vereine['${v.id}'])">` : wappen(v);
const PLATZTEXT = { T: 'im Tor', A: 'in der Abwehr', M: 'im Mittelfeld', S: 'im Sturm' };

spiele.manager = {
  titel: 'Liga-Manager', von: 'spielen',
  kurz: () => { const st = standLesen(speicher.lies('manager-zuletzt', 'vfb')); return st ? `Platz ${mgr.rangliste(st).find(z => z.wir).platz}` : ''; },
  start(buehne) {
    let st, seite = 'elf', statWas = 'tore', wahl = null, stopp = null, zug = null, gezogen = false;   // wahl = angetippter Spieler (id)
    const sichern = () => speicher.schreib(standKey(st.verein), st);
    const S = id => mgr.spieler(st, id), plaetze = () => FORMATIONEN[st.formation].split(' '), wir = () => mgr.verein(st, st.verein).name;
    const rand = { T: [50, 91], A: 73, M: 45, S: 16 };

    // ---------- Anzeige ----------
    const balken = id => { const f = Math.round(mgr.fit(st, id)); return `<span class="balken" title="Fitness"><i class="${f < 65 ? 'm' : ''}" style="width:${f}%"></i></span>`; };
    const zeile = (id, extra, attr, zahl = mgr.staerke(st, id)) => { const s = S(id); return `<button class="reihe${id === wahl ? ' an' : ''}" ${attr}="${id}"><span class="minifoto">${managerBild(s)}</span><span class="n">${sicher(s.name)}<small>${POSITION[s.pos]}, ${ausbau.alter(st, id)} Jahre${extra}</small></span>${balken(id)}<span class="s">${zahl}</span></button>`; };

    const seiten = {
      elf() {
        const pl = plaetze(), je = {}, zahl = p => pl.filter(x => x === p).length, platz = st.elf.indexOf(wahl);
        const felder = pl.map((p, i) => {
          je[p] = (je[p] || 0) + 1;
          const x = je[p] / (zahl(p) + 1) * 100, y = p === 'T' ? rand.T[1] : rand[p] + (zahl(p) > 3 && (je[p] === 1 || je[p] === zahl(p)) ? -5 : 0), id = st.elf[i], s = S(id), fremd = mgr.heimat(s) !== p;
          return `<button class="pos ${fremd ? 'falsch' : ''} ${id === wahl ? 'an' : ''}" style="left:${zahl(p) > 3 ? 50 + (x - 50) * 1.3 : x}%;top:${y}%" data-platz="${i}" data-id="${id}"><i>${managerBild(s)}</i><em class="${mgr.fit(st, id) < 65 ? 'muede' : ''}">${Math.round(mgr.leistung(st, id, p))}</em>${sicher(nachname(s))}</button>`;
        }).join('');
        const ordnung = id => 'TAMXS'.indexOf(S(id).pos), bank = st.kader.filter(id => !st.elf.includes(id));
        const aufPlatz = platz < 0 ? null : pl[platz];
        bank.sort((a, b) => aufPlatz ? mgr.leistung(st, b, aufPlatz) - mgr.leistung(st, a, aufPlatz) : ordnung(a) - ordnung(b) || mgr.staerke(st, b) - mgr.staerke(st, a));
        const text = aufPlatz ? `Wer spielt ${PLATZTEXT[aufPlatz]}?` : 'Bank';
        const hinweis = !wahl ? 'Zieh einen Spieler auf einen anderen Platz. Oder tipp erst ihn und dann den Platz an.' : aufPlatz ? `Die Zahl zeigt, wie stark jeder ${PLATZTEXT[aufPlatz]} wäre.` : `Tipp auf den Platz für ${sicher(S(wahl).name)}. Die Zahlen zeigen, wie stark er dort wäre.`;
        return `<div class="elf"><div class="platz">${felder}</div><div class="bank">
          <div class="wahl">${Object.keys(FORMATIONEN).map(f => `<button data-form="${f}" class="${f === st.formation ? 'an' : ''}">${f}</button>`).join('')}</div>
          <div class="wahl">${Object.keys(TAKTIK).map(t => `<button data-taktik="${t}" class="${t === st.taktik ? 'an' : ''}">${t}</button>`).join('')}<button data-tun="beste">Beste Elf</button></div>
          <h3>${text}</h3><p class="leise">${hinweis}</p>${bank.map(id => zeile(id, '', 'data-id', aufPlatz ? Math.round(mgr.leistung(st, id, aufPlatz)) : undefined)).join('')}</div></div>`;
      },
      kader() {
        const eigen = Object.keys(eigene);
        return `<div class="zwei"><div><h3>Training</h3><p>Du hast <b>${st.einheiten}</b> ${st.einheiten === 1 ? 'Einheit' : 'Einheiten'}. Nach jedem Spiel kommen ${ausbau.einheiten(st)} dazu, mehr als ${ausbau.einheitenMax(st)} gehen nicht.</p>
            <p class="leise">Tipp auf einen Spieler, um einen Wert zu trainieren oder ihn zu erholen.</p><div class="wahl"><button data-tun="trainer" ${st.einheiten ? '' : 'disabled'}>Trainer entscheiden lassen</button></div>
            <h3>Eigene Spieler</h3><p class="leise">Erfinde bis zu ${EIGENE_MAX} Spieler. Sie spielen sofort in deiner Mannschaft.</p>${eigen.map(id => zeile(id, ', dein Spieler', 'data-bau')).join('')}
            ${eigen.length < EIGENE_MAX ? '<div class="wahl" style="margin-top:10px"><button data-bau="neu">Spieler erstellen</button></div>' : ''}</div>
          <div><h3>Kader</h3>${[...st.kader].sort((a, b) => 'TAMXS'.indexOf(S(a).pos) - 'TAMXS'.indexOf(S(b).pos) || mgr.staerke(st, b) - mgr.staerke(st, a)).map(id => zeile(id, (st.serie[id] || 0) > 2 ? `, ${st.serie[id]} Spiele in Folge` : '', 'data-trainiere')).join('')}</div></div>`;
      },
      gelaende() {
        return `${gelaende(st)}<div class="anlagen">${Object.entries(ANLAGEN).map(([k, a]) => {
          const n = ausbau.stufe(st, k), p = ausbau.preis(st, k);
          return `<div class="anlage"><h3>${a.name}</h3><p class="stufen" aria-label="Stufe ${n} von 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'an' : ''}"></i>`).join('')}</p><p>${a.wirkt(n)}</p>${p === undefined ? '<p class="leise">Fertig ausgebaut</p>' : `<p class="leise">Danach: ${a.wirkt(n + 1)}</p><button class="k ${p <= st.geld ? 'rot' : ''}" data-ausbau="${k}" ${p <= st.geld ? '' : 'disabled'}>Ausbauen für ${mgr.geld(p)}</button>`}</div>`;
        }).join('')}</div>`;
      },
      markt() {
        const tausch = Math.floor(profil.muenzen / 50), a = st.angebot && st.kader.includes(st.angebot.id) && st.angebot;
        const angebote = ausland => st.markt.filter(id => !!spieler[id].ausland === ausland).map(id => zeile(id, `, ${spieler[id].verein.name}, <b>${mgr.geld(mgr.wert(st, id))}</b>`, 'data-kauf')).join('');
        return `<div class="zwei"><div><h3>Kaufen</h3><p class="leise">Du hast ${mgr.geld(st.geld)} Nach jedem Spieltag gibt es neue Angebote.</p>${angebote(false)}<h3>Aus dem Ausland</h3>${angebote(true)}
          <div class="wahl" style="margin-top:14px"><button data-tun="muenzen" ${tausch ? '' : 'disabled'}>50 Münzen in 1 Mio. tauschen (du hast ${profil.muenzen})</button></div></div>
          <div>${a ? `<h3>Angebot aus dem Ausland</h3><p>${EUROPA_TEAMS[a.verein].name} will ${sicher(S(a.id).name)} kaufen und zahlt <b>${mgr.geld(a.geld)}</b> Das Angebot gilt bis zum nächsten Spiel.</p>${zeile(a.id, `, <b>${mgr.geld(a.geld)}</b>`, 'data-angebot')}` : ''}<h3>Verkaufen</h3><p class="leise">Du bekommst 80 % vom Marktwert.</p>${st.kader.filter(id => !eigene[id]).sort((a, b) => mgr.staerke(st, b) - mgr.staerke(st, a)).map(id => zeile(id, `, ${mgr.geld(mgr.wert(st, id) * .8)}`, 'data-verkauf')).join('')}</div></div>`;
      },
      tabelle: () => `<div class="zwei"><div><h3>Deine Saison</h3><p>${praemienText()}</p>${tabellenHtml(mgr.rangliste(st), true)}<div class="wahl" style="margin-top:16px"><button data-tun="praemien">Alle Prämien</button><button data-tun="vonvorn">Ganz neu anfangen</button></div></div><div><h3>${st.tag ? `Ergebnisse vom ${st.tag}. Spieltag` : 'Noch kein Spieltag gespielt'}</h3>${partien(st.ergebnisse)}</div></div>`,
      spieler: () => statistikSeite(st, statWas),
      europa() {
        const e = st.europa;
        if (!e) return '<div class="schmal"><h3>Diese Saison ohne Europapokal</h3><p>Werde in der Liga Vierter oder besser, dann spielst du nächste Saison in der Champions League. Platz 5 und 6 reichen für die Europa League. Schon fürs Mitmachen gibt es Geld.</p><div class="wahl"><button data-tun="praemien">Alle Prämien</button></div></div>';
        const lage = e.sieger === st.verein ? 'Du hast den Pokal gewonnen!' : e.raus ? `Du bist ${e.raus} ausgeschieden.` : `Als Nächstes: ${EUROPA_RUNDEN[e.runde]}${europa.dran(st) ? '' : `, nach dem ${EUROPA_TAGE[e.runde]}. Spieltag`}.`;
        const gruppen = [...e.gruppen].sort((a, b) => (st.verein in b.tabelle) - (st.verein in a.tabelle));
        const ko = e.runde >= 6 && !e.sieger ? `<h3>${['Viertelfinale', 'Viertelfinale', 'Halbfinale', 'Halbfinale', 'Finale'][e.runde - 6]}</h3>${e.paare.map(p => `<div class="partie${[p.a, p.b].includes(st.verein) ? ' wir' : ''}"><span>${sicher(mgr.verein(st, p.a).name)}</span><b class="${e.runde % 2 ? '' : 'zeit'}">${e.runde % 2 ? `${p.ta}:${p.tb}` : 'gegen'}</b><span>${sicher(mgr.verein(st, p.b).name)}</span></div>`).join('')}` : '';
        return `<div class="zwei"><div><h3>${EUROPA_NAME[e.art]}</h3><p>${lage}</p><div class="wahl"><button data-tun="praemien">Alle Prämien</button></div>${st.euroTitel ? `<p class="leise">Europapokal-Siege: ${st.euroTitel}</p>` : ''}${ko}${e.ergebnisse.length ? `<h3>Letzte Ergebnisse</h3>${partien(e.ergebnisse)}` : '<p class="leise">Die ersten zwei jeder Gruppe kommen ins Viertelfinale.</p>'}</div>
          <div>${gruppen.map(g => `<h3>Gruppe ${'ABCD'[e.gruppen.indexOf(g)]}</h3>${tabellenHtml(mgr.sortiere(st, g.tabelle), true)}`).join('')}</div></div>`;
      },
    };
    function praemienText() {
      const p = mgr.rangliste(st).find(z => z.wir).platz, start = europa.startgeld(p);
      if (!st.tag) return `Der Meister bekommt am Saisonende ${LIGA_PRAEMIEN[0]} Mio. Je besser dein Platz, desto mehr Geld.`;
      return `Mit Platz ${p} bekommst du am Saisonende <b>${LIGA_PRAEMIEN[p - 1]} Mio.</b>${start ? ` Dazu kommen ${start} Mio. für die ${EUROPA_NAME[europa.artFuer(p)]}.` : ''}${p > 1 ? ` Platz ${p - 1} bringt ${LIGA_PRAEMIEN[p - 2] + europa.startgeld(p - 1)} Mio.` : ''}`;
    }
    function praemienListe() {
      const { CL, EL } = EUROPA_PRAEMIEN, zahl = x => String(x).replace('.', ',');
      const zeilen = [['Dabei sein', 'start'], ['Sieg in der Gruppe', 'sieg'], ['Unentschieden in der Gruppe', 'remis'], ['Viertelfinale erreicht', 'viertel'], ['Halbfinale erreicht', 'halb'], ['Finale erreicht', 'finale'], ['Pokal gewonnen', 'titel']];
      dialog(`<h2>Prämien in Mio.</h2><div class="praemien">${LIGA_PRAEMIEN.map((g, i) => `<span>${i + 1}. Platz <b>${g}</b></span>`).join('')}</div>
        <table class="statistik"><tr><th>Europapokal</th><th>Champions League</th><th>Europa League</th></tr>${zeilen.map(([n, k]) => `<tr><td>${n}</td><td>${zahl(CL[k])}</td><td>${zahl(EL[k])}</td></tr>`).join('')}</table>`, [['Alles klar', null, true]]);
    }
    const partien = liste => liste.map(([h, g, a, b]) => `<div class="partie${h === st.verein || g === st.verein ? ' wir' : ''}"><span>${sicher(mgr.verein(st, h).name)}</span><b>${a}:${b}</b><span>${sicher(mgr.verein(st, g).name)}</span></div>`).join('');

    function naechstesSpielText() {
      const euro = europa.dran(st);
      if (!euro && st.tag >= st.plan.length) return 'Saison abschließen';
      const [h, g] = euro ? europa.naechstes(st) : st.plan[st.tag].find(p => p.includes(st.verein)), ort = h === st.verein ? 'gegen' : 'bei';
      return `${euro ? EUROPA_NAME[st.europa.art] : `${st.tag + 1}. Spieltag`}: ${ort} ${sicher(mgr.verein(st, h === st.verein ? g : h).name)}`;
    }
    function male() {
      const rollen = sel => { const el = buehne.querySelector(sel); return el ? el.scrollTop : 0; }, oben = [rollen('.mgin'), rollen('.bank')];
      $('info').textContent = `Saison ${st.saison}, Kasse ${mgr.geld(st.geld)}`;
      buehne.innerHTML = `<div class="mg"><div class="reiter">${[['elf', 'Aufstellung'], ['kader', 'Training'], ['markt', 'Transfers'], ['gelaende', 'Verein'], ['tabelle', 'Tabelle'], ['spieler', 'Spieler'], ['europa', 'Europa']].map(([k, n]) => `<button data-seite="${k}" class="${k === seite ? 'an' : ''}">${n}</button>`).join('')}
        <button class="k anpfeifen" data-tun="anpfiff"><b>Anpfiff</b><small>${naechstesSpielText()}</small></button></div><div class="mgin">${seiten[seite]()}</div></div>`;
      buehne.querySelector('.mgin').scrollTop = oben[0];
      if (buehne.querySelector('.bank')) { buehne.querySelector('.bank').scrollTop = oben[1]; zeigeMoeglich(st.elf.includes(wahl) ? null : wahl); }
      fotosLaden(buehne);
    }
    /** Ist jemand von der Bank gewählt oder wird gezogen, zeigen die Plätze, wie stark er dort wäre. */
    function zeigeMoeglich(id) {
      const pl = plaetze();
      buehne.querySelectorAll('.pos').forEach(b => {
        const i = +b.dataset.platz, wer = id || b.dataset.id;
        b.querySelector('em').textContent = Math.round(mgr.leistung(st, wer, pl[i]));
        b.classList.toggle('passt', !!id && mgr.heimat(S(id)) === pl[i]);
      });
    }

    // ---------- Aufstellen ----------
    /** Setzt a an die Stelle von b: zwei auf dem Feld tauschen den Platz, sonst kommt einer rein und einer raus. */
    function tausche(a, b) {
      const i = st.elf.indexOf(a), j = st.elf.indexOf(b);
      if (a === b || (i < 0 && j < 0)) return false;
      if (i >= 0) st.elf[i] = b;
      if (j >= 0) st.elf[j] = a;
      ton.klick();
      return true;
    }
    function tippe(id) {
      if (!wahl) wahl = id;
      else if (wahl === id || tausche(wahl, id)) wahl = null;
      else wahl = id;                                          // zwei Bankspieler: der neue ist gewählt
    }
    const ziel = e => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.platz [data-id], .bank [data-id]'); return b || null; };
    function zugStart(e) {
      const b = e.target.closest('.platz [data-id], .bank [data-id]');
      gezogen = false;
      if (b && e.isPrimary !== false) zug = { id: b.dataset.id, bank: !!b.closest('.bank'), x: e.clientX, y: e.clientY, bild: null };
    }
    function zugWeiter(e) {
      if (!zug) return;
      const dx = Math.abs(e.clientX - zug.x), dy = Math.abs(e.clientY - zug.y);
      if (!zug.bild) {
        // Auf der Bank heißt hoch/runter scrollen, zur Seite ziehen
        if (Math.max(dx, dy) < 9) return;
        if (zug.bank && dy > dx) { zug = null; return; }
        zug.bild = document.createElement('div');
        zug.bild.className = 'zugbild';
        zug.bild.innerHTML = managerBild(S(zug.id));
        document.body.append(zug.bild); fotosLaden(zug.bild);
        zeigeMoeglich(zug.id);
      }
      zug.bild.style.transform = `translate(${e.clientX - 32}px,${e.clientY - 46}px)`;
      const z = ziel(e);
      buehne.querySelectorAll('.drueber').forEach(x => x !== z && x.classList.remove('drueber'));
      if (z) z.classList.add('drueber');
    }
    function zugEnde(e) {
      if (!zug) return;
      const { id, bild } = zug;
      zug = null;
      if (!bild) return;
      bild.remove(); gezogen = true; setTimeout(() => { gezogen = false; }, 50);
      const z = e.type === 'pointerup' && ziel(e);
      if (z) tausche(id, z.dataset.id);
      wahl = null; sichern(); male();
    }

    // ---------- Training ----------
    function spielerDialog(id) {
      const s = S(id), w = mgr.werte(st, id), platz = mgr.heimat(s), plus = st.plus[id] || {}, z = statistik.gesamt(st, id);
      dialog(`<div class="steckbrief"><div>${managerBild(s)}</div><div><h2>${sicher(s.name)}</h2><p>${POSITION[s.pos]}, ${ausbau.alter(st, id)} Jahre, ${ausbau.entwicklung(ausbau.alter(st, id))}</p><p>Marktwert ${mgr.geld(mgr.wert(st, id))} Stärke <b>${mgr.staerke(st, id)}</b></p>${z[0] ? `<p>Diese Saison: ${z[0]} ${z[0] === 1 ? 'Spiel' : 'Spiele'}, ${z[1]} ${z[1] === 1 ? 'Tor' : 'Tore'}, ${z[2]} ${z[2] === 1 ? 'Vorlage' : 'Vorlagen'}</p>` : ''}<p>Fitness ${Math.round(mgr.fit(st, id))} von 100${(st.serie[id] || 0) > 2 ? `, ${st.serie[id]} Spiele in Folge` : ''}</p><p class="leise">${['T', 'A', 'M', 'S'].map(p => `${POSITION[p]} ${Math.round(mgr.staerkeAuf(st, id, p))}`).join(', ')}</p></div></div>
        <p>Noch <b>${st.einheiten}</b> Trainingseinheiten. Fett ist, was auf seiner Position zählt.</p>
        ${Object.keys(WERTE).filter(k => platz === 'T' ? !['schuss', 'dribbling'].includes(k) : k !== 'halten').map(k => `<div class="regler"><span class="${GEWICHT[platz][k] ? 'fett' : ''}">${WERTE[k]}</span><span class="balken"><i style="width:${w[k]}%"></i></span><b>${w[k]}${plus[k] ? `<small class="${plus[k] < 0 ? 'minus' : ''}">${plus[k] > 0 ? '+' : '−'}${Math.abs(plus[k])}</small>` : ''}</b><button class="k" data-lerne="${k}" ${mgr.kannTrainieren(st, id, k) ? '' : 'disabled'} aria-label="${WERTE[k]} trainieren">+</button></div>`).join('')}
        <div class="wahl" style="margin-top:12px"><button data-lerne="pause" ${st.einheiten && mgr.fit(st, id) < 100 ? '' : 'disabled'}>Erholen: +25 Fitness für 1 Einheit</button></div>`, [['Fertig', male, true]]);
      fotosLaden($('dialogbox'));
      $('dialogbox').onclick = e => {
        const b = e.target.closest('[data-lerne]');
        if (!b) return;
        if (b.dataset.lerne === 'pause' ? mgr.erhole(st, id) : mgr.trainiere(st, id, b.dataset.lerne)) { ton.klick(); sichern(); }
        const oben = $('dialogbox').scrollTop;
        spielerDialog(id); $('dialogbox').scrollTop = oben;
      };
    }

    // ---------- Liveticker ----------
    function ticker(sp) {
      const ereignisse = [], heimName = mgr.verein(st, sp.h).name, gastName = mgr.verein(st, sp.g).name, dort = mgr.verein(st, sp.heim ? sp.g : sp.h), pl = plaetze();
      // Wer gut schießt und weiter vorne spielt, trifft öfter
      const lose = st.elf.map((id, i) => ({ T: 0, A: 1, M: 3, S: 6 }[pl[i]]) * Math.max(.2, (mgr.werte(st, id).schuss - 30) / 40)), alleLose = lose.reduce((a, b) => a + b, 0);
      const schuetze = () => { let r = Math.random() * alleLose, i = 0; while (i < 10 && (r -= lose[i]) > 0) i++; return S(st.elf[i]); };
      const ihr = dort.spieler ? dort.spieler.filter(s => 'MS'.includes(s.pos)) : null, gegner = () => ihr ? eins(ihr).name : `Der Stürmer von ${dort.name}`;
      const heisst = id => S(id).name, fuer = e => (e.seite === 'h') === sp.heim ? (st.verein === 'vfb' ? 'den VfB' : wir()) : dort.name;
      sp.ereignisse.forEach(e => {
        const text = e.art !== 'tor' ? `${e.art === 'rot' ? 'Rote' : 'Gelbe'} Karte für ${heisst(e.wer)}.` : `Tor für ${fuer(e)}!${e.wer ? ` ${heisst(e.wer)} trifft.` : ''}${e.vorlage ? ` Vorlage: ${heisst(e.vorlage)}.` : ''}`;
        ereignisse.push({ min: e.min, text, karte: e.art !== 'tor' && e.art, ...(e.art === 'tor' && { tor: e.seite, wer: e.wer && S(e.wer) }) });
      });
      const farbe = [() => `${schuetze().name} zieht ab, knapp drüber.`, () => 'Ecke für uns, die Abwehr klärt.', () => `Starke Parade von ${S(st.elf[0]).name}.`, () => `${gegner()} schießt an den Pfosten.`, () => 'Die Kurve singt.', () => `${schuetze().name} mit einem Hackentrick. Das Stadion tobt.`, () => 'Ein Hund läuft aufs Feld. Er ist schneller als alle anderen.', () => `${dort.name} drückt jetzt.`];
      const muede = st.elf.filter(id => mgr.fit(st, id) < 55);
      if (muede.length) farbe.push(() => `${S(eins(muede)).name} ist platt und braucht bald eine Pause.`);
      mische(farbe).slice(0, 5).forEach(f => ereignisse.push({ min: ganz(1, 90), text: f() }));
      ereignisse.push({ min: 45.5, text: 'Halbzeit.' }, { min: 91, text: 'Abpfiff!', ende: true });

      stopp = liveticker(buehne, {
        kopf: sp.europa ? `${sp.europa}, ${sp.runde}` : '', heim: heimName, gast: gastName, ereignisse, jubel: e => (e.tor === 'h') === sp.heim,
        abpfiff(melde, knopf) {
          const lage = !sp.europa ? ` Platz ${mgr.rangliste(st).find(x => x.wir).platz} in der Tabelle.` : '';
          melde(`${sp.wir > sp.die ? 'Sieg!' : sp.wir === sp.die ? 'Unentschieden.' : 'Niederlage.'} ${mgr.geld(sp.praemie)} für die Kasse und ${ausbau.einheiten(st)} Trainingseinheiten.${lage}`);
          if (sp.bonus) melde(`Dazu kommen ${mgr.geld(sp.bonus)} Prämie aus der ${sp.europa}.`);
          if (sp.europa) {
            if (sp.gesamt) melde(`${sp.runde === 'Finale' ? '' : `Zusammen steht es ${sp.gesamt.join(':')}. `}${sp.elfer ? 'Es geht ins Elfmeterschießen … ' : ''}${sp.titel ? `Du gewinnst die ${sp.europa}!` : sp.weiter ? 'Du bist eine Runde weiter!' : 'Leider ausgeschieden.'}`);
            else if (sp.gruppeGeschafft) melde('Du stehst im Viertelfinale!');
            else if (sp.raus) melde('Das reicht nicht. Du bist in der Gruppe ausgeschieden.');
          }
          knopf.onclick = () => {
            seite = sp.europa ? 'europa' : 'tabelle'; male();
            if (sp.titel) { profil.muenzen += 100; profilSichern(); torAlarm([sp.wir, sp.die], `${sp.europa} gewonnen! 100 Münzen für dich.`, 'POKAL!', wir()); }
          };
        },
      });
    }

    function anpfiff() {
      wahl = null;
      if (europa.dran(st)) { const sp = europa.runde(st); if (st.europa.raus) europa.zuEnde(st); sichern(); return ticker(sp); }
      if (st.tag >= st.plan.length) return abschluss();
      const sp = mgr.spieltag(st);
      sichern(); ticker(sp);
    }
    function abschluss() {
      const p = mgr.rangliste(st).find(z => z.wir).platz, praemie = LIGA_PRAEMIEN[p - 1], start = europa.startgeld(p), [koenig] = statistik.beste(st, 'tore', 1);
      const text = p === 1 ? 'Deutscher Meister! Die Schale gehört dir.' : p <= 4 ? 'Das reicht für die Champions League.' : p <= 6 ? 'Du spielst nächstes Jahr in der Europa League.' : p <= 15 ? 'Klasse gehalten.' : 'Das war knapp. Der Vorstand gibt dir noch eine Chance.';
      dialog(`<h2>Platz ${p}</h2><p>${text}</p>${koenig ? `<p>Torschützenkönig ist <b>${sicher(S(koenig[0]).name)}</b> (${sicher(statistik.vereinVon(st, koenig[0]))}) mit ${koenig[1][1]} Toren.</p>` : ''}<p>Prämie für Platz ${p}: <b>${praemie} Mio.</b>${start ? `<br>Teilnahme an der ${EUROPA_NAME[europa.artFuer(p)]}: <b>${start} Mio.</b>` : ''}</p>`, [['Neue Saison', () => { if (p === 1) st.titel++; st = mgr.neueSaison(st); seite = 'elf'; sichern(); male(); jahresbericht(); }, true]]);
    }
    function jahresbericht() {
      const b = st.bericht, t = b && st.talente[b.talent];
      if (!t) return;
      const liste = l => l.sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 5).map(([id, d]) => `${sicher(S(id).name)} (${d > 0 ? '+' : '−'}${Math.abs(d)})`).join(', ');
      dialog(`<h2>Alle sind ein Jahr älter</h2><div class="steckbrief"><div>${managerBild(S(b.talent))}</div><div><p><b>Neu aus dem Internat:</b><br>${sicher(t.name)}, ${t.alter} Jahre, ${POSITION[t.pos]}, Stärke ${mgr.staerke(st, b.talent)}</p>${b.besser.length ? `<p><b>Besser geworden:</b> ${liste(b.besser)}</p>` : ''}${b.schlechter.length ? `<p><b>Nicht mehr so stark:</b> ${liste(b.schlechter)}</p>` : ''}${b.ende.length ? `<p><b>Karriere beendet:</b> ${b.ende.map(sicher).join(', ')}</p>` : ''}</div></div>`, [['Los geht’s', null, true]]);
    }

    // ---------- Spielstand wählen ----------
    function vereinWaehlen() {
      const eigener = standLesen('eigen');
      const kachel = (id, bild, name, text) => `<button data-verein="${id}">${bild}<b>${name}</b><small>${text}</small></button>`;
      const lage = (s, sonst) => s ? `<strong>Saison ${s.saison}, Platz ${mgr.rangliste(s).find(z => z.wir).platz}</strong>` : sonst;
      const staerke = v => `<span class="sterne" aria-label="Stärke ${sterne(v)} von 5">${'★'.repeat(sterne(v))}<i>${'★'.repeat(5 - sterne(v))}</i></span> ${v.vorjahr[0] > 15 ? 'Aufsteiger' : `${v.vorjahr[0]}. Platz`}`;
      $('info').textContent = '';
      buehne.innerHTML = `<div class="seite vereinsseite"><h2>Welchen Verein willst du trainieren?</h2><p class="leise">Die Sterne zeigen, wie stark ein Verein ist. Sie kommen aus der Tabelle der letzten Saison.</p><div class="vereinswahl">
        ${zurWahl().map(v => kachel(v.id, logo(v), v.id === 'vfb' ? 'VfB Stuttgart' : v.name, lage(standLesen(v.id), staerke(v)))).join('')}
        ${kachel('eigen', wappen(eigener ? eigener.eigen : { name: '?', farben: ['#a3abb7', '#e7eaee'] }), eigener ? sicher(eigener.eigen.name) : 'Eigener Verein', lage(eigener, 'Selbst gründen'))}
        ${kachel('duell', '<svg viewBox="0 0 100 110" aria-hidden="true"><circle cx="50" cy="55" r="44" fill="#e2001a"/><text x="50" y="69" text-anchor="middle" font-size="40" font-weight="800" fill="#fff">1:1</text></svg>', 'Duell', 'Gegen Freunde')}</div></div>`;
      buehne.onclick = e => {
        const b = e.target.closest('[data-verein]'), id = b && b.dataset.verein;
        if (!b) return;
        ton.klick();
        if (id === 'duell') return oeffne('duell');
        const da = standLesen(id);
        da ? beginne(mgr.auffrischen(da)) : id === 'eigen' ? gruenden() : beginne(mgr.neu(id));
      };
    }
    const gruenden = () => vereinBauen(buehne, v => v ? beginne(mgr.neu(v)) : vereinWaehlen());
    function beginne(stand) { st = stand; speicher.schreib('manager-zuletzt', st.verein); wahl = null; buehne.onclick = klick; sichern(); male(); }
    function baue(id) {
      spielerBauen(buehne, mgr.verein(st, st.verein).farben, id === 'neu' ? null : id, () => { mgr.auffrischen(st); beginne(st); });
    }

    function klick(e) {
      const b = e.target.closest('button');
      if (!b || gezogen || !buehne.querySelector('.mg') || b.closest('.ticker')) return;
      const d = b.dataset;
      if (d.stat) statWas = d.stat;
      else if (d.seite) { seite = d.seite; wahl = null; buehne.querySelector('.mgin').scrollTop = 0; }
      else if (d.id) tippe(d.id);
      else if (d.form) { st.formation = d.form; wahl = null; mgr.beste(st); }
      else if (d.taktik) st.taktik = d.taktik;
      else if (d.trainiere) return spielerDialog(d.trainiere);
      else if (d.bau) return baue(d.bau);
      else if (d.ausbau) { if (ausbau.baue(st, d.ausbau)) ton.tor(); }
      else if (d.tun === 'beste') { mgr.beste(st); wahl = null; }
      else if (d.tun === 'trainer') { mgr.trainerHilft(st); ton.tor(); }
      else if (d.tun === 'vonvorn') return dialog('<h2>Ganz neu anfangen?</h2><p>Dein Spielstand mit diesem Verein ist dann weg. Deine eigenen Spieler bleiben.</p>', [['Neu anfangen', () => { seite = 'elf'; st.verein === 'eigen' ? gruenden() : beginne(mgr.neu(st.verein)); }, true], ['Abbrechen']]);
      else if (d.tun === 'praemien') return praemienListe();
      else if (d.tun === 'muenzen') { profil.muenzen -= 50; st.geld += 1; profilSichern(); }
      else if (d.kauf) {
        const s = S(d.kauf), w = mgr.wert(st, s.id);
        if (w > st.geld) return dialog(`<h2>Zu teuer</h2><p>${sicher(s.name)} kostet ${mgr.geld(w)} Du hast ${mgr.geld(st.geld)}</p>`, [['Verstanden', null, true]]);
        return dialog(`<h2>${sicher(s.name)} kaufen?</h2><p>${POSITION[s.pos]}, ${ausbau.alter(st, s.id)} Jahre, Stärke ${mgr.staerke(st, s.id)}. Er ${ausbau.entwicklung(ausbau.alter(st, s.id)).replace('im besten Alter', 'ist im besten Alter')}.</p><p>Er kostet ${mgr.geld(w)}</p>`, [['Kaufen', () => { st.geld -= w; st.kader.push(s.id); st.markt = st.markt.filter(i => i !== s.id); sichern(); male(); }, true], ['Abbrechen']]);
      } else if (d.verkauf || d.angebot) {
        const s = S(d.verkauf || d.angebot), w = d.angebot ? st.angebot.geld : mgr.wert(st, s.id) * .8, rest = st.kader.filter(i => i !== s.id);
        if (rest.length < 14 || !rest.some(i => S(i).pos === 'T')) return dialog('<h2>Geht nicht</h2><p>Du brauchst mindestens 14 Spieler und einen Torwart.</p>', [['Verstanden', null, true]]);
        return dialog(`<h2>${sicher(s.name)} verkaufen?</h2><p>${d.angebot ? `${EUROPA_TEAMS[st.angebot.verein].name} zahlt dir` : 'Du bekommst'} ${mgr.geld(w)}</p>`, [['Verkaufen', () => { st.geld += w; st.kader = rest; delete st.plus[s.id]; delete st.talente[s.id]; if (!spieler[s.id]) delete st.stat[s.id]; if (st.elf.includes(s.id)) mgr.beste(st); sichern(); male(); }, true], ['Abbrechen']]);
      } else if (d.tun === 'anpfiff') return anpfiff();
      else return;
      sichern(); male();
    }

    const horcher = [[buehne, 'pointerdown', zugStart], [document, 'pointermove', zugWeiter], [document, 'pointerup', zugEnde], [document, 'pointercancel', zugEnde], [buehne, 'dragstart', e => e.preventDefault()]];
    horcher.forEach(([wo, was, tun]) => wo.addEventListener(was, tun));
    vereinWaehlen();
    return () => {
      if (stopp) stopp();
      buehne.onclick = null; $('dialogbox').onclick = null;
      if (zug && zug.bild) zug.bild.remove();
      horcher.forEach(([wo, was, tun]) => wo.removeEventListener(was, tun));
    };
  },
};
