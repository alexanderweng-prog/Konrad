'use strict';
// Liga-Manager: Ansichten für Vorschau, Kalender, Transfers und die Tabellen aller Ligen. Liefert HTML, die Bedienung ist in manager.js.

const LAUNETEXT = l => l >= 75 ? 'froh' : l >= 45 ? 'zufrieden' : l >= 20 ? 'unzufrieden' : 'will weg';
/** Kleines Gesicht für die Laune. */
const launeBild = l => `<svg class="laune" viewBox="0 0 24 24" role="img" aria-label="${LAUNETEXT(l)}"><circle cx="12" cy="12" r="11" fill="${l >= 75 ? '#3fae5a' : l >= 45 ? '#b7cf4a' : l >= 20 ? '#ffb02e' : '#e2001a'}"/><circle cx="8" cy="9.500" r="1.700"/><circle cx="16" cy="9.500" r="1.700"/><path d="M7 ${l >= 45 ? 14 : 17}Q12 ${l >= 75 ? 20 : l >= 45 ? 17 : l >= 20 ? 14 : 11} 17 ${l >= 45 ? 14 : 17}" fill="none" stroke="#1b1d24" stroke-width="2" stroke-linecap="round"/></svg>`;
const spieleText = n => `${n} ${n === 1 ? 'Spiel' : 'Spiele'}`;

const ansicht = {
  // ---------- Vor dem Spiel ----------
  /** Unser nächstes Spiel: { h, g, euro, titel } oder nichts, wenn die Saison vorbei ist. */
  naechstes(st) {
    if (europa.dran(st)) { const [h, g] = europa.naechstes(st); return { h, g, euro: true, titel: `${EUROPA_NAME[st.europa.art]}, ${EUROPA_RUNDEN[st.europa.runde]}` }; }
    if (st.tag >= st.plan.length) return null;
    const [h, g] = st.plan[st.tag].find(p => p.includes(st.verein));
    return { h, g, titel: `${LIGEN[st.liga].name}, ${st.tag + 1}. Spieltag` };
  },
  /** Chancen in Prozent: [Heimsieg, Unentschieden, Auswärtssieg] */
  chancen(st, h, g) {
    const [ha, hd] = mgr.teamwert(st, h), [ga, gd] = mgr.teamwert(st, g), x = 1.6 * Math.exp((ha - gd) / 16), y = 1.3 * Math.exp((ga - hd) / 16);
    const p = (l, k) => { let r = Math.exp(-l); for (let i = 1; i <= k; i++) r *= l / i; return r; }, s = [0, 0, 0];
    for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) s[a > b ? 0 : a === b ? 1 : 2] += p(x, a) * p(y, b);
    const heim = Math.round(s[0] * 100), remis = Math.round(s[1] * 100);
    return [heim, remis, 100 - heim - remis];
  },
  /** Elf als [Kürzel, Platz, Zahl]; Computer-Vereine spielen 4-4-2, ihre Zahlen passen zur Mannschaftsstärke. */
  elf(st, v) {
    if (v === st.verein) { const pl = FORMATIONEN[st.formation].split(' '); return st.elf.map((id, i) => [id, pl[i], Math.round(mgr.leistung(st, id, pl[i]))]); }
    const je = { T: 1, A: 4, M: 4, S: 2 };
    const elf = statistik.stamm(st, v).filter(([, p]) => je[p]-- > 0), schnitt = elf.reduce((n, [id]) => n + spieler[id].staerke, 0) / elf.length;
    return elf.map(([id, p]) => [id, p, Math.round(spieler[id].staerke + mgr.teamwert(st, v)[0] + 2 - schnitt)]);
  },
  vorschau(st, n) {
    const seite = (v, rechts) => {
      const elf = ansicht.elf(st, v), je = {};
      return elf.map(([id, p, zahl]) => {
        je[p] = (je[p] || 0) + 1;
        const x = { T: 5, A: 17, M: 30.5, S: 43 }[p], y = je[p] / (elf.filter(e => e[1] === p).length + 1) * 100, s = mgr.spieler(st, id);
        return `<div class="vsp" style="left:${rechts ? 100 - x : x}%;top:${y}%"><i>${managerBild(s)}</i><em>${zahl}</em><span>${sicher(nachname(s))}</span></div>`;
      }).join('');
    };
    const [a, b] = [n.h, n.g].map(v => mgr.teamwert(st, v).map(Math.round)), mitte = x => Math.round((x[0] + x[1]) / 2), [s, u, d] = ansicht.chancen(st, n.h, n.g), V = v => mgr.verein(st, v);
    const balken = (text, x, y) => `<div class="vergleich"><b>${x}</b><span class="${x >= y ? 'vorn' : ''}"><i style="width:${klemme((x - 40) * 2, 4, 100)}%"></i></span><em>${text}</em><span class="${y >= x ? 'vorn' : ''}"><i style="width:${klemme((y - 40) * 2, 4, 100)}%"></i></span><b>${y}</b></div>`;
    return `<div class="vorschau"><p class="leise">${n.titel}</p><div class="vskopf">${[n.h, n.g].map(v => `<div>${logo(V(v))}<b>${sicher(V(v).name)}</b></div>`).join('<span>gegen</span>')}</div>
      <div class="vsfeld">${seite(n.h, false)}${seite(n.g, true)}</div>
      ${balken('Stärke', mitte(a), mitte(b))}${balken('Angriff', a[0], b[0])}${balken('Abwehr', a[1], b[1])}
      <div class="chance" role="img" aria-label="Chancen"><i style="flex:${s}">${s} %</i><i style="flex:${u}">${u} %</i><i style="flex:${d}">${d} %</i></div><p class="leise chancentext"><span>${sicher(V(n.h).name)} gewinnt</span><span>Unentschieden</span><span>${sicher(V(n.g).name)} gewinnt</span></p></div>`;
  },
  warnung(st) {
    const muede = st.elf.filter(id => mgr.fit(st, id) < 60).map(id => sicher(mgr.spieler(st, id).name));
    return muede.length ? `<p class="warnung"><b>Verletzungsgefahr:</b> ${muede.join(', ')} ${muede.length === 1 ? 'ist' : 'sind'} sehr müde.</p>` : '';
  },
  kalender(st) {
    const n = ansicht.naechstes(st), zeilen = [];
    st.plan.forEach((t, i) => {
      const [h, g] = t.find(p => p.includes(st.verein)), e = st.verlauf[i], runde = st.europa && !st.europa.raus && !st.europa.sieger ? EUROPA_TAGE.indexOf(i) : -1;
      if (runde >= st.europa?.runde) zeilen.push(`<div class="partie euro"><span>${EUROPA_NAME[st.europa.art]}</span><b class="zeit">Europa</b><span>${EUROPA_RUNDEN[runde]}</span></div>`);
      zeilen.push(`<div class="partie${i === st.tag && !(n && n.euro) ? ' wir' : ''}"><span>${sicher(mgr.verein(st, h).name)}</span><b class="${e ? '' : 'zeit'}">${e ? e.join(':') : i < st.tag ? 'gespielt' : `${i + 1}. Tag`}</b><span>${sicher(mgr.verein(st, g).name)}</span></div>`);
    });
    return `${n ? `<h3>Nächstes Spiel</h3>${ansicht.vorschau(st, n)}` : '<h3>Alle Spiele sind gespielt</h3>'}<h3>Alle Spiele</h3><div class="spielliste">${zeilen.join('')}</div>`;
  },

  // ---------- Tabellen ----------
  ligaWahl: (gewaehlt, attr, alle) => `<select ${attr}>${alle ? `<option value="">${alle}</option>` : ''}${Object.keys(LAENDER).map(land => `<optgroup label="${LAENDER[land]}">${Object.values(LIGEN).filter(l => l.land === land && l.id !== 'rl').map(l => `<option value="${l.id}" ${l.id === gewaehlt ? 'selected' : ''}>${l.name}</option>`).join('')}</optgroup>`).join('')}</select>`,
  tabelle(st, l) {
    const reihe = ligawelt.tabelle(st, l);
    return `<table class="liga"><tr><th></th><th>Verein</th><th>Spiele</th><th>Tore</th><th>Diff.</th><th>Pkt.</th></tr>${reihe.map(z => `<tr class="${z.wir ? 'wir ' : ''}${ligawelt.zone(l, z.platz, reihe.length)}"><td>${z.platz}</td><td>${sicher(z.name)}</td><td>${z.sp}</td><td>${z.tore}:${z.gegen}</td><td>${z.tore - z.gegen}</td><td>${z.pkt}</td></tr>`).join('')}</table>
      <p class="leise legende">${UEBERGAENGE.some(u => u[1] === l) ? '<i class="auf"></i>Aufstieg ' : ''}${UEBERGAENGE.some(u => u[0] === l) ? '<i class="ab"></i>Abstieg ' : ''}<i class="vielleicht"></i>Entscheidungsspiel</p>`;
  },
  /** Auf- und Absteiger aller Ligen nach dem Saisonwechsel. */
  wechsel(st, b) {
    const namen = l => l.map(v => `<span class="${v === st.verein ? 'wirtext' : ''}">${sicher(mgr.verein(st, v).name)}</span>`).join(', ');
    return Object.values(LIGEN).filter(l => l.id !== 'rl').map(l => `<h3>${l.name}</h3><p><b>Meister:</b> ${namen([b[l.id].meister])}${b[l.id].auf.length ? `<br><b>Steigen auf:</b> ${namen(b[l.id].auf)}` : ''}${b[l.id].ab.length ? `<br><b>Steigen ab:</b> ${namen(b[l.id].ab)}` : ''}</p>`).join('');
  },

  // ---------- Transfers ----------
  status(st, id) {
    const s = transfer.gesperrt(st, id);
    return s ? `<span class="marke grau">noch ${s} Spieltage gesperrt</span>` : st.markt.includes(id) ? '<span class="marke gruen">Transferliste</span>' : '<span class="marke">Abwerben</span>';
  },
  zeile(st, id) {
    const s = spieler[id];
    return `<button class="reihe" data-kauf="${id}"><span class="minifoto">${managerBild(s)}</span><span class="n">${sicher(s.name)}<small>${POSITION[s.pos]}, ${ausbau.alter(st, id)}, ${sicher(mgr.verein(st, transfer.vereinVon(st, id)).name)}</small></span><span class="preis">${mgr.geld(transfer.preis(st, s))}${ansicht.status(st, id)}</span><span class="s">${s.staerke}</span></button>`;
  },
  treffer: (st, filter) => transfer.suche(st, filter).map(s => ansicht.zeile(st, s.id)).join('') || '<p>Niemand gefunden. Ändere deine Suche.</p>',
  bericht(st) {
    const zeile = ([id, von, an, geld]) => {
      const s = mgr.spieler(st, id), wir = von === st.verein || an === st.verein;
      return s ? `<div class="reihe${wir ? ' wir' : ''}"><span class="minifoto">${managerBild(s)}</span><span class="n">${sicher(s.name)}<small>${sicher(mgr.verein(st, von).name)} zu ${sicher(mgr.verein(st, an).name)}</small></span><span class="preis">${mgr.geld(geld)}</span><span class="s">${mgr.staerke(st, id)}</span></div>` : '';
    };
    const teil = b => `<div><h3>Saison ${b.saison}, nach dem ${b.tag}. Spieltag</h3>${[...b.liste].sort((x, y) => (y[1] === st.verein || y[2] === st.verein) - (x[1] === st.verein || x[2] === st.verein) || y[3] - x[3]).map(zeile).join('')}</div>`;
    return st.berichte.length ? `<div class="zwei">${st.berichte.map(teil).join('')}</div>` : '<p>Noch keine Wechsel. Nach dem ersten Spieltag steht hier, wer wohin gegangen ist.</p>';
  },
};
