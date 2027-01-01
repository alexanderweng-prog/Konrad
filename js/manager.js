'use strict';
// Liga-Manager, Teil 4: Bedienung. Aufstellen (auch mit Ziehen), Kader und Training, Transfers, Tabelle, Europapokal, Liveticker.

/** Jeder Verein hat seinen eigenen Spielstand. */
const standKey = verein => verein === 'vfb' ? 'manager' : `manager-${verein}`;
const standLesen = verein => speicher.lies(standKey(verein), null);
/** Alle Bundesligisten: der VfB zuerst, dann nach der Tabelle 2025/26. */
const zurWahl = () => [...ligen[0].vereine].sort((a, b) => (b.id === 'vfb') - (a.id === 'vfb') || a.vorjahr[0] - b.vorjahr[0]);
const sterne = v => 1 + [58, 64.5, 67.2, 72.5].filter(w => v.wert >= w).length;
const logoPfad = id => `bilder/wappen/${id}.png`;
/** Vereinswappen; fehlt das Bild oder ist es ein eigener Verein, kommt das gezeichnete Schild. */
const logo = v => LIGEN.bl1.vereine.includes(v.id) ? `<img src="${logoPfad(v.id)}" alt="" onerror="this.outerHTML=wappen(vereine['${v.id}'])">` : wappen(v);
const PLATZTEXT = { T: 'im Tor', A: 'in der Abwehr', M: 'im Mittelfeld', S: 'im Sturm' };

spiele.manager = {
  titel: 'Liga-Manager', von: 'spielen',
  kurz: () => { const st = standLesen(speicher.lies('manager-zuletzt', 'vfb')); return st ? `Platz ${mgr.rangliste(st).find(z => z.wir).platz}` : ''; },
  start(buehne) {
    let st, seite = 'elf', statWas = 'tore', markt = 'liste', suche = {}, liga = null, wahl = null, stopp = null, zug = null, gezogen = false;   // wahl = angetippter Spieler (id)
    const sichern = () => speicher.schreib(standKey(st.verein), st);
    const S = id => mgr.spieler(st, id), plaetze = () => FORMATIONEN[st.formation].split(' '), wir = () => mgr.verein(st, st.verein).name;
    const rand = { T: [50, 91], A: 73, M: 45, S: 16 };

    // ---------- Anzeige ----------
    const balken = id => { const f = Math.round(mgr.fit(st, id)); return `<span class="balken" title="Fitness"><i class="${f < 65 ? 'm' : ''}" style="width:${f}%"></i></span>`; };
    const zeile = (id, extra, attr, zahl = mgr.staerke(st, id)) => { const s = S(id); return `<button class="reihe${id === wahl ? ' an' : ''}" ${attr}="${id}"><span class="minifoto">${managerBild(s)}</span><span class="n">${sicher(s.name)}<small>${mgr.verletzt(st, id) ? `<b class="verletzt">Verletzt, fehlt ${spieleText(mgr.verletzt(st, id))}</b>` : `${POSITION[s.pos]}, ${ausbau.alter(st, id)} Jahre${extra}`}</small></span>${launeBild(mgr.laune(st, id))}${balken(id)}<span class="s">${zahl}</span></button>`; };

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
        const teile = { liste: 'Transferliste', suche: 'Suchen', verkauf: 'Verkaufen', bericht: 'Transferbericht' };
        return `<div class="wahl">${Object.entries(teile).map(([k, n]) => `<button data-markt="${k}" class="${k === markt ? 'an' : ''}">${n}${k === 'verkauf' && angebotDa() ? ' (Angebot)' : ''}</button>`).join('')}</div>${marktteile[markt]()}`;
      },
      tabelle() {
        const l = liga || st.liga, eigene = l === st.liga;
        return `<div class="zwei"><div>${ansicht.ligaWahl(l, 'data-ligawahl aria-label="Liga"')}${eigene ? `<p>${praemienText()}</p>` : ''}${ansicht.tabelle(st, l)}</div>
          <div>${eigene ? `<h3>${st.tag ? `Ergebnisse vom ${st.tag}. Spieltag` : 'Noch kein Spieltag gespielt'}</h3>${partien(st.ergebnisse)}` : `<h3>${LIGEN[l].name}</h3><p>Die anderen Ligen spielen gleichzeitig mit dir. Am Saisonende gibt es auch dort Aufsteiger und Absteiger.</p>`}
          <div class="wahl" style="margin-top:16px"><button data-tun="praemien">Alle Prämien</button><button data-tun="vonvorn">Ganz neu anfangen</button></div></div></div>`;
      },
      kalender: () => ansicht.kalender(st),
      vorschau() { const n = ansicht.naechstes(st); return `<div class="knoepfe vsknoepfe"><button class="k rot" data-tun="los">Anpfiff</button><button class="k" data-seite="elf">Zurück zur Aufstellung</button></div>${ansicht.warnung(st)}${ansicht.vorschau(st, n)}`; },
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
    const angebotDa = () => st.angebot && st.kader.includes(st.angebot.id) && st.angebot;
    const marktteile = {
      liste() {
        const tausch = Math.floor(profil.muenzen / 50);
        return `<p>Diese Spieler will ihr Verein abgeben. Du hast ${mgr.geld(st.geld)}</p><div class="zweispaltig">${[...st.markt].sort((a, b) => spieler[b].staerke - spieler[a].staerke).map(id => ansicht.zeile(st, id)).join('')}</div>
          <div class="wahl" style="margin-top:14px"><button data-tun="muenzen" ${tausch ? '' : 'disabled'}>50 Münzen in 1 Mio. tauschen (du hast ${profil.muenzen})</button></div>`;
      },
      suche: () => `<p>Such jeden Spieler aus allen Ligen. Steht er nicht auf der Transferliste, musst du ihn abwerben. Das ist teurer.</p>
        <div class="suche"><input data-suche="text" value="${sicher(suche.text || '')}" placeholder="Name oder Verein" aria-label="Name oder Verein" autocomplete="off" spellcheck="false">${ansicht.ligaWahl(suche.liga, 'data-suche="liga" aria-label="Liga"', 'Alle Ligen')}
        <select data-suche="pos" aria-label="Position"><option value="">Alle Positionen</option>${['T', 'A', 'M', 'S'].map(p => `<option value="${p}" ${suche.pos === p ? 'selected' : ''}>${POSITION[p]}</option>`).join('')}</select></div>
        <div class="zweispaltig" id="treffer">${ansicht.treffer(st, suche)}</div>`,
      verkauf() {
        const a = angebotDa();
        return `${a ? `<div class="angebot"><h3>Angebot</h3><p>${sicher(mgr.verein(st, a.verein).name)} will ${sicher(S(a.id).name)} kaufen und zahlt <b>${mgr.geld(a.geld)}</b> Das Angebot gilt bis zum nächsten Spiel.</p><div class="wahl"><button data-angebot="${a.id}">Annehmen</button><button data-tun="mehr" ${a.mehr ? 'disabled' : ''}>Mehr verlangen</button><button data-tun="ablehnen">Ablehnen</button></div></div>` : ''}
          <p>Du bekommst 80 % vom Marktwert. Bei einem Angebot bekommst du mehr.</p><div class="zweispaltig">${st.kader.filter(id => !eigene[id]).sort((a, b) => mgr.staerke(st, b) - mgr.staerke(st, a)).map(id => zeile(id, `, ${mgr.geld(mgr.wert(st, id) * .8)}`, 'data-verkauf')).join('')}</div>`;
      },
      bericht: () => ansicht.bericht(st),
    };
    function praemienText() {
      const reihe = mgr.rangliste(st), p = reihe.find(z => z.wir).platz, mio = x => mgr.geld(x).replace(',0', ''), start = q => { const art = mgr.europaArt(st, q); return art ? EUROPA_PRAEMIEN[art].start : 0; };
      if (!st.tag) return `Der Meister bekommt am Saisonende ${mio(mgr.praemie(st, 1))} Je besser dein Platz, desto mehr Geld.`;
      return `Mit Platz ${p} bekommst du am Saisonende <b>${mio(mgr.praemie(st, p))}</b>${start(p) ? ` Dazu kommen ${start(p)} Mio. für die ${EUROPA_NAME[mgr.europaArt(st, p)]}.` : ''}${p > 1 ? ` Platz ${p - 1} bringt ${mio(mgr.praemie(st, p - 1) + start(p - 1))}` : ''}`;
    }
    function praemienListe() {
      const { CL, EL } = EUROPA_PRAEMIEN, zahl = x => String(x).replace('.', ',');
      const zeilen = [['Dabei sein', 'start'], ['Sieg in der Gruppe', 'sieg'], ['Unentschieden in der Gruppe', 'remis'], ['Viertelfinale erreicht', 'viertel'], ['Halbfinale erreicht', 'halb'], ['Finale erreicht', 'finale'], ['Pokal gewonnen', 'titel']];
      dialog(`<h2>Prämien in Mio.</h2><div class="praemien">${Object.keys(st.tabelle).map((_, i) => `<span>${i + 1}. Platz <b>${zahl(mgr.praemie(st, i + 1))}</b></span>`).join('')}</div>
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
      buehne.innerHTML = `<div class="mg"><div class="reiter">${[['elf', 'Aufstellung'], ['kader', 'Training'], ['markt', 'Transfers'], ['gelaende', 'Verein'], ['tabelle', 'Tabelle'], ['spieler', 'Spieler'], ['europa', 'Europa'], ['kalender', 'Kalender']].map(([k, n]) => `<button data-seite="${k}" class="${k === seite ? 'an' : ''}">${n}</button>`).join('')}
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
      const i = st.elf.indexOf(a), j = st.elf.indexOf(b), krank = [a, b].find(id => !st.elf.includes(id) && mgr.verletzt(st, id));
      if (a === b || (i < 0 && j < 0)) return false;
      if (krank) { dialog(`<h2>${sicher(S(krank).name)} ist verletzt</h2><p>Er fehlt noch ${spieleText(mgr.verletzt(st, krank))}.</p>`, [['Verstanden', null, true]]); return false; }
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
      dialog(`<div class="steckbrief"><div>${managerBild(s)}</div><div><h2>${sicher(s.name)}</h2><p>${POSITION[s.pos]}, ${ausbau.alter(st, id)} Jahre, ${ausbau.entwicklung(ausbau.alter(st, id))}</p><p>Marktwert ${mgr.geld(mgr.wert(st, id))} Stärke <b>${mgr.staerke(st, id)}</b></p>${z[0] ? `<p>Diese Saison: ${z[0]} ${z[0] === 1 ? 'Spiel' : 'Spiele'}, ${z[1]} ${z[1] === 1 ? 'Tor' : 'Tore'}, ${z[2]} ${z[2] === 1 ? 'Vorlage' : 'Vorlagen'}</p>` : ''}<p>Fitness ${Math.round(mgr.fit(st, id))} von 100${(st.serie[id] || 0) > 2 ? `, ${st.serie[id]} Spiele in Folge` : ''}${mgr.fit(st, id) < 60 ? ', <b class="verletzt">Verletzungsgefahr</b>' : ''}</p><p>${launeBild(mgr.laune(st, id))} ${mgr.verletzt(st, id) ? `<b class="verletzt">Verletzt, fehlt ${spieleText(mgr.verletzt(st, id))}</b>` : `Er ist ${LAUNETEXT(mgr.laune(st, id))}`.replace('ist will', 'will')}</p><p class="leise">${['T', 'A', 'M', 'S'].map(p => `${POSITION[p]} ${Math.round(mgr.staerkeAuf(st, id, p))}`).join(', ')}</p></div></div>
        <p>Noch <b>${st.einheiten}</b> Trainingseinheiten. Fett ist, was auf seiner Position zählt.</p>
        ${Object.keys(WERTE).filter(k => platz === 'T' ? !['schuss', 'dribbling'].includes(k) : k !== 'halten').map(k => `<div class="regler"><span class="${GEWICHT[platz][k] ? 'fett' : ''}">${WERTE[k]}</span><span class="balken"><i style="width:${w[k]}%"></i></span><b>${w[k]}${plus[k] ? `<small class="${plus[k] < 0 ? 'minus' : ''}">${plus[k] > 0 ? '+' : '−'}${Math.abs(plus[k])}</small>` : ''}</b><button class="k" data-lerne="${k}" ${mgr.kannTrainieren(st, id, k) ? '' : 'disabled'} aria-label="${WERTE[k]} trainieren">+</button></div>`).join('')}
        <div class="wahl" style="margin-top:12px"><button data-lerne="pause" ${st.einheiten && mgr.fit(st, id) < 100 ? '' : 'disabled'}>Erholen: +25 Fitness für 1 Einheit</button><button data-lerne="rede" ${st.einheiten && !eigene[id] && (st.geredet || {})[id] !== transfer.woche(st) ? '' : 'disabled'}>Mit ihm reden: bessere Laune für 1 Einheit</button></div>`, [['Fertig', male, true]]);
      fotosLaden($('dialogbox'));
      $('dialogbox').onclick = e => {
        const b = e.target.closest('[data-lerne]');
        if (!b) return;
        if (b.dataset.lerne === 'pause' ? mgr.erhole(st, id) : b.dataset.lerne === 'rede' ? mgr.rede(st, id) : mgr.trainiere(st, id, b.dataset.lerne)) { ton.klick(); sichern(); }
        const oben = $('dialogbox').scrollTop;
        spielerDialog(id); $('dialogbox').scrollTop = oben;
      };
    }

    // ---------- Liveticker ----------
    function ticker(sp) {
      const ereignisse = [], heimName = mgr.verein(st, sp.h).name, gastName = mgr.verein(st, sp.g).name, dort = mgr.verein(st, sp.heim ? sp.g : sp.h), pl = plaetze();
      // Wer gut schießt und weiter vorne spielt, trifft öfter
      const lose = sp.elf.map((id, i) => ({ T: 0, A: 1, M: 3, S: 6 }[pl[i]]) * Math.max(.2, (mgr.werte(st, id).schuss - 30) / 40)), alleLose = lose.reduce((a, b) => a + b, 0);
      const schuetze = () => { let r = Math.random() * alleLose, i = 0; while (i < 10 && (r -= lose[i]) > 0) i++; return S(sp.elf[i]); };
      const ihr = dort.spieler ? dort.spieler.filter(s => 'MS'.includes(s.pos)) : null, gegner = () => ihr ? eins(ihr).name : `Der Stürmer von ${dort.name}`;
      const heisst = id => S(id).name, fuer = e => (e.seite === 'h') === sp.heim ? (st.verein === 'vfb' ? 'den VfB' : wir()) : dort.name;
      sp.ereignisse.forEach(e => {
        const text = e.art !== 'tor' ? `${e.art === 'rot' ? 'Rote' : 'Gelbe'} Karte für ${heisst(e.wer)}.` : `Tor für ${fuer(e)}!${e.wer ? ` ${heisst(e.wer)} trifft.` : ''}${e.vorlage ? ` Vorlage: ${heisst(e.vorlage)}.` : ''}`;
        ereignisse.push({ min: e.min, text, karte: e.art !== 'tor' && e.art, ...(e.art === 'tor' && { tor: e.seite, wer: e.wer && S(e.wer) }) });
      });
      sp.verletzte.forEach(([id, n]) => ereignisse.push({ min: ganz(20, 88), text: `${heisst(id)} verletzt sich und fehlt ${spieleText(n)}.` }));
      const farbe = [() => `${schuetze().name} zieht ab, knapp drüber.`, () => 'Ecke für uns, die Abwehr klärt.', () => `Starke Parade von ${S(sp.elf[0]).name}.`, () => `${gegner()} schießt an den Pfosten.`, () => 'Die Kurve singt.', () => `${schuetze().name} mit einem Hackentrick. Das Stadion tobt.`, () => 'Ein Hund läuft aufs Feld. Er ist schneller als alle anderen.', () => `${dort.name} drückt jetzt.`];
      const muede = sp.elf.filter(id => mgr.fit(st, id) < 55);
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

    /** Erst die Vorschau, nach dem letzten Spiel der Saisonabschluss. */
    function anpfiff() {
      wahl = null;
      if (seite === 'vorschau') return los();
      if (!ansicht.naechstes(st)) return abschluss();
      mgr.ersetzeVerletzte(st);
      seite = 'vorschau'; male(); buehne.querySelector('.mgin').scrollTop = 0;
    }
    function los() {
      const euro = europa.dran(st), sp = euro ? europa.runde(st) : mgr.spieltag(st);
      if (euro && st.europa.raus) europa.zuEnde(st);
      sichern(); ticker(sp);
    }
    function abschluss() {
      const reihe = mgr.rangliste(st), p = reihe.find(z => z.wir).platz, l = LIGEN[st.liga], art = mgr.europaArt(st, p), [koenig] = statistik.beste(st, 'tore', 1);
      const b = st.wechselBericht ||= ligawelt.wechsel(st), auf = b[l.id].auf.includes(st.verein), ab = b[l.id].ab.includes(st.verein);
      const d = [b[l.id].duell, ...Object.values(b).map(x => x.duell)].find(x => x && [x.oben, x.unten].includes(st.verein)), gegner = d && mgr.verein(st, d.oben === st.verein ? d.unten : d.oben).name;
      sichern();
      const text = [
        p === 1 ? `${MEISTERTITEL[l.id] || `Meister der ${l.name}`}! Die Schale gehört dir.` : '',
        d ? `In der Relegation gegen ${sicher(gegner)} hast du ${d.sieger === st.verein ? 'gewonnen' : 'verloren'}.` : '',
        auf ? `Du steigst auf: ${LIGEN[UEBERGAENGE.find(u => u[1] === l.id)[0]].name}!` : ab ? `Du steigst ab: ${LIGEN[UEBERGAENGE.find(u => u[0] === l.id)[1]].name}. Nächstes Jahr kannst du zurückkommen.` : '',
        art ? `Du spielst nächstes Jahr in der ${EUROPA_NAME[art]}.` : !auf && !ab && p > 1 ? 'Du bleibst in der Liga.' : '',
      ].filter(Boolean).join(' ');
      dialog(`<h2>Platz ${p}</h2><p>${text}</p>${koenig ? `<p>Torschützenkönig ist <b>${sicher(S(koenig[0]).name)}</b> (${sicher(statistik.vereinVon(st, koenig[0]))}) mit ${koenig[1][1]} Toren.</p>` : ''}<p>Prämie für Platz ${p}: <b>${mgr.geld(mgr.praemie(st, p))}</b>${art ? `<br>Teilnahme an der ${EUROPA_NAME[art]}: <b>${mgr.geld(EUROPA_PRAEMIEN[art].start)}</b>` : ''}</p>`,
        [['Neue Saison', () => { if (p === 1 && l.stufe === 1) st.titel++; st = mgr.neueSaison(st); seite = 'elf'; liga = null; sichern(); male(); jahresbericht(b); }, true]]);
    }
    function jahresbericht(wechsel) {
      const b = st.bericht, t = b && st.talente[b.talent];
      if (!t) return;
      const liste = l => l.sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 5).map(([id, d]) => `${sicher(S(id).name)} (${d > 0 ? '+' : '−'}${Math.abs(d)})`).join(', ');
      dialog(`<h2>Alle sind ein Jahr älter</h2><div class="steckbrief"><div>${managerBild(S(b.talent))}</div><div><p><b>Neu aus dem Internat:</b><br>${sicher(t.name)}, ${t.alter} Jahre, ${POSITION[t.pos]}, Stärke ${mgr.staerke(st, b.talent)}</p>${b.besser.length ? `<p><b>Besser geworden:</b> ${liste(b.besser)}</p>` : ''}${b.schlechter.length ? `<p><b>Nicht mehr so stark:</b> ${liste(b.schlechter)}</p>` : ''}${b.ende.length ? `<p><b>Karriere beendet:</b> ${b.ende.map(sicher).join(', ')}</p>` : ''}${b.weg.length ? `<p><b>Waren unzufrieden und sind gegangen:</b> ${b.weg.map(([n, v]) => `${sicher(n)} (${sicher(mgr.verein(st, v).name)})`).join(', ')}</p>` : ''}</div></div>`, [['Weiter', () => dialog(`<h2>Auf- und Absteiger</h2><div class="wechselliste">${ansicht.wechsel(st, wechsel)}</div>`, [['Los geht’s', null, true]]), true]]);
    }

    // ---------- Spielstand wählen ----------
    function vereinWaehlen(l = 'bl1') {
      const eigener = standLesen('eigen');
      const kachel = (id, bild, name, text) => `<button data-verein="${id}">${bild}<b>${name}</b><small>${text}</small></button>`;
      const lage = (s, sonst) => s ? `<strong>Saison ${s.saison}, Platz ${mgr.rangliste(s).find(z => z.wir).platz}</strong>` : sonst;
      const staerke = v => `<span class="sterne" aria-label="Stärke ${sterne(v)} von 5">${'★'.repeat(sterne(v))}<i>${'★'.repeat(5 - sterne(v))}</i></span>${v.vorjahr ? v.vorjahr[0] > 15 ? ' Aufsteiger' : ` ${v.vorjahr[0]}. Platz` : ''}`;
      const auswahl = l === 'bl1' ? zurWahl() : LIGEN[l].vereine.map(id => vereine[id]).sort((a, b) => b.wert - a.wert);
      $('info').textContent = '';
      buehne.innerHTML = `<div class="seite vereinsseite"><h2>Welchen Verein willst du trainieren?</h2><div class="ligawahl">${ansicht.ligaWahl(l, 'id="ligaWahl" aria-label="Liga"')}<p class="leise">${l === 'bl1' ? 'Die Sterne zeigen, wie stark ein Verein ist.' : LIGEN[l].stufe > 1 ? 'Hier hast du weniger Geld. Dafür kannst du aufsteigen!' + (LIGEN[l].land === 'de' ? '' : ' Die Spieler sind erfunden.') : 'Bei Vereinen ohne echten Kader sind die Spieler erfunden.'}</p></div><div class="vereinswahl">
        ${auswahl.map(v => kachel(v.id, logo(v), v.id === 'vfb' ? 'VfB Stuttgart' : v.name, lage(standLesen(v.id), staerke(v)))).join('')}
        ${l === 'bl1' ? kachel('eigen', wappen(eigener ? eigener.eigen : { name: '?', farben: ['#a3abb7', '#e7eaee'] }), eigener ? sicher(eigener.eigen.name) : 'Eigener Verein', lage(eigener, 'Selbst gründen')) + kachel('duell', '<svg viewBox="0 0 100 110" aria-hidden="true"><circle cx="50" cy="55" r="44" fill="#e2001a"/><text x="50" y="69" text-anchor="middle" font-size="40" font-weight="800" fill="#fff">1:1</text></svg>', 'Duell', 'Gegen Freunde') : ''}</div></div>`;
      buehne.onchange = e => { if (e.target.id === 'ligaWahl') vereinWaehlen(e.target.value); };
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
    function beginne(stand) { st = stand; speicher.schreib('manager-zuletzt', st.verein); wahl = null; buehne.onclick = klick; buehne.oninput = buehne.onchange = eingabe; sichern(); male(); }
    function baue(id) {
      spielerBauen(buehne, mgr.verein(st, st.verein).farben, id === 'neu' ? null : id, () => { mgr.auffrischen(st); beginne(st); });
    }

    /** Auswahlfelder und Suche; beim Tippen wird nur die Trefferliste neu gezeichnet. */
    function eingabe(e) {
      const d = e.target.dataset;
      if ('ligawahl' in d && e.type === 'change') { liga = e.target.value; male(); }
      // Nicht auf change hören: Das käme beim Antippen eines Treffers und würde ihn unter dem Finger austauschen
      if (d.suche && e.type === 'input') { suche[d.suche] = e.target.value; $('treffer').innerHTML = ansicht.treffer(st, suche); fotosLaden($('treffer')); }
    }

    // ---------- Verhandeln ----------
    function verhandle(id, betrag) {
      const s = S(id), wert = transfer.preis(st, s), wille = transfer.wille(st, id), hand = transfer.handgeld(st, id), dort = mgr.verein(st, transfer.vereinVon(st, id)).name, aufListe = st.markt.includes(id), sperre = transfer.gesperrt(st, id), zu = [['Verstanden', null, true]];
      const kopfzeile = `<div class="steckbrief"><div>${managerBild(s)}</div><div><h2>${sicher(s.name)}</h2><p>${POSITION[s.pos]}, ${ausbau.alter(st, id)} Jahre, Stärke <b>${mgr.staerke(st, id)}</b></p><p>${sicher(dort)} ${ansicht.status(st, id)}</p><p>Marktwert ${mgr.geld(wert)}</p></div></div>`;
      const zeig = (html, k) => { dialog(kopfzeile + html, k); fotosLaden($('dialogbox')); };
      if (sperre) return zeig(`<p>${sicher(dort)} will gerade nicht mehr mit dir reden. Versuch es in ${sperre} ${sperre === 1 ? 'Spieltag' : 'Spieltagen'} wieder.</p>`, zu);
      if (wille === 'nein') return zeig('<p><b>Er will nicht zu dir.</b> Dein Verein ist ihm noch nicht stark genug.</p>', zu);
      betrag ??= Math.round(wert * 10) / 10;
      const von = Math.max(.1, Math.round(wert * 5) / 10), bis = Math.max(von + 1, Math.round(wert * 22) / 10), schritt = bis > 20 ? .5 : .1;
      zeig(`<p>${aufListe ? 'Sein Verein will ihn abgeben.' : 'Du willst ihn abwerben. Sein Verein gibt ihn nur für viel Geld her.'} ${wille === 'gern' ? 'Er kommt gern zu dir.' : `Er ist unentschlossen und will ${mgr.geld(hand)} Handgeld.`}</p>
        <p class="gebot" id="gebot">${mgr.geld(betrag)}</p><div class="regler"><button class="k" data-gebot="-1" aria-label="Weniger">−</button><input type="range" id="gebotRegler" min="${von}" max="${bis}" step="${schritt}" value="${betrag}" aria-label="Gebot"><button class="k" data-gebot="1" aria-label="Mehr">+</button></div>
        <p class="leise">Du hast ${mgr.geld(st.geld)} ${transfer.gebote(st, id) === 1 ? '<b>Das ist dein letztes Gebot.</b>' : 'Du hast zwei Gebote.'}</p>`, [['Gebot abgeben', () => gebotAb(id, +regler.value), true], ['Abbrechen']]);
      const regler = $('gebotRegler'), neu = () => { $('gebot').textContent = mgr.geld(+regler.value); };
      regler.oninput = neu;
      $('dialogbox').onclick = e => { const b = e.target.closest('[data-gebot]'); if (b) { regler.value = +regler.value + b.dataset.gebot * schritt; neu(); } };
    }
    function gebotAb(id, betrag) {
      const s = S(id), hand = transfer.handgeld(st, id), dort = mgr.verein(st, transfer.vereinVon(st, id)).name;
      if (betrag + hand > st.geld) return dialog(`<h2>Zu teuer</h2><p>Du brauchst ${mgr.geld(betrag + hand)} Du hast ${mgr.geld(st.geld)}</p>`, [['Anderes Gebot', () => verhandle(id, betrag), true], ['Abbrechen']]);
      const a = transfer.biete(st, id, betrag);
      sichern(); male();
      if (a.ja) { ton.tor(); return dialog(`<h2>${sicher(dort)} sagt Ja!</h2><p><b>${sicher(s.name)}</b> spielt jetzt für dich. Du zahlst ${mgr.geld(betrag)}${hand ? ` Dazu kommen ${mgr.geld(hand)} Handgeld.` : ''}</p>`, [['Super', null, true]]); }
      ton.daneben();
      dialog(`<h2>${sicher(dort)} sagt Nein</h2><p>„${a.antwort}“</p><p>${a.rest ? 'Du darfst noch ein Gebot abgeben.' : `Das war dein letztes Gebot. Erst in ${SPERRE_TAGE} Spieltagen kannst du es wieder versuchen.`}</p>`, a.rest ? [['Mehr bieten', () => verhandle(id, betrag), true], ['Später']] : [['Verstanden', null, true]]);
    }

    function klick(e) {
      const b = e.target.closest('button');
      if (!b || gezogen || !buehne.querySelector('.mg') || b.closest('.ticker')) return;
      const d = b.dataset;
      if (d.stat) statWas = d.stat;
      else if (d.seite) { seite = d.seite; wahl = null; buehne.querySelector('.mgin').scrollTop = 0; }
      else if (d.markt) { markt = d.markt; buehne.querySelector('.mgin').scrollTop = 0; }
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
      else if (d.kauf) return verhandle(d.kauf);
      else if (d.tun === 'ablehnen') st.angebot = null;
      else if (d.tun === 'mehr') {
        const name = mgr.verein(st, st.angebot.verein).name, ja = transfer.mehrVerlangen(st);
        dialog(ja ? `<h2>Sie legen etwas drauf</h2><p>${sicher(name)} zahlt jetzt <b>${mgr.geld(st.angebot.geld)}</b></p>` : `<h2>Das war zu viel</h2><p>${sicher(name)} zieht das Angebot zurück.</p>`, [['Verstanden', null, true]]);
      }
      else if (d.verkauf || d.angebot) {
        const s = S(d.verkauf || d.angebot), w = d.angebot ? st.angebot.geld : mgr.wert(st, s.id) * .8, rest = st.kader.filter(i => i !== s.id);
        if (rest.length < 14 || !rest.some(i => S(i).pos === 'T')) return dialog('<h2>Geht nicht</h2><p>Du brauchst mindestens 14 Spieler und einen Torwart.</p>', [['Verstanden', null, true]]);
        return dialog(`<h2>${sicher(s.name)} verkaufen?</h2><p>${d.angebot ? `${sicher(mgr.verein(st, st.angebot.verein).name)} zahlt dir` : 'Du bekommst'} ${mgr.geld(w)}</p>`, [['Verkaufen', () => { transfer.gib(st, s.id, d.angebot ? st.angebot.verein : transfer.abnehmer(st, mgr.staerke(st, s.id), st.verein), w); sichern(); male(); }, true], ['Abbrechen']]);
      } else if (d.tun === 'anpfiff') return anpfiff();
      else if (d.tun === 'los') return los();
      else return;
      sichern(); male();
    }

    const horcher = [[buehne, 'pointerdown', zugStart], [document, 'pointermove', zugWeiter], [document, 'pointerup', zugEnde], [document, 'pointercancel', zugEnde], [buehne, 'dragstart', e => e.preventDefault()]];
    horcher.forEach(([wo, was, tun]) => wo.addEventListener(was, tun));
    vereinWaehlen();
    return () => {
      if (stopp) stopp();
      buehne.onclick = buehne.oninput = buehne.onchange = null; $('dialogbox').onclick = null;
      if (zug && zug.bild) zug.bild.remove();
      horcher.forEach(([wo, was, tun]) => wo.removeEventListener(was, tun));
    };
  },
};
