# Anpfiff – Konrads Fußball-App

Private App in HTML/CSS/JavaScript ohne Build. `index.html` lässt sich auch per Doppelklick öffnen.
Spielstand, Münzen und Sticker liegen im Browser des iPads (localStorage), nicht auf dem Server.

## Auf den Home-Server

1. Ordner aufs MacBook legen, darin `docker compose up -d`. Prüfen: <http://127.0.0.1:8097>
2. Im Cloudflare-Tunnel einen eigenen Hostnamen auf den Dienst legen, z. B. `vfb.alexander-weng.com`
   - cloudflared läuft auf dem Mac: `http://127.0.0.1:8097`
   - cloudflared läuft in Docker: `http://host.docker.internal:8097`
3. **Zugang schützen, bevor die Adresse benutzt wird:** Cloudflare Zero Trust, Access, Application für diesen Hostnamen,
   nur bestimmte E-Mail-Adressen erlauben und eine lange Sitzungsdauer wählen, sonst muss sich Konrad oft neu anmelden.
4. Auf dem iPad in Safari öffnen, Teilen, „Zum Home-Bildschirm“.

Den Port kannst du in `compose.yaml` ändern, falls 8097 belegt ist.

## Eigene Bilder

| Datei | Wofür |
|---|---|
| `bilder/wappen.png` | Wappen auf der Startseite |
| `bilder/maskottchen.png` | Figur auf der Startseite und in den Lernspielen (ohne Datei: ein Fuchs), am besten mit durchsichtigem Hintergrund |
| `ton/hymne.m4a` oder `ton/hymne.mp3` | Vereinshymne, spielt nach einem VfB-Sieg beim nächsten Öffnen |
| `ton/trost.m4a` oder `ton/trost.mp3` | Trostlied, spielt nach einer Niederlage beim nächsten Öffnen |
| `bilder/spieler/<id>.jpg` | Spielerfoto, hochkant etwa 300 × 330 Pixel |

Alle Datei-Namen stehen in `bilder/spieler/LISTE.csv`, z. B. `vfb-deniz-undav.jpg`. Fehlt ein Foto, zeichnet die App ein Trikot in den Vereinsfarben mit Rückennummer.

## Inhalte ändern

- **Hilfe:** alle Texte stehen in `js/hilfe.js`. Ändern sich Regeln in einem Spiel, dort mit anpassen.
- **Kapitel:** gleiches Format wie in der Lernapp Familie Weng. Datei nach `inhalt/` kopieren, in `index.html` eintragen (vor `js/start.js`).
- **Weitere Ligen:** `daten/bundesliga1.js` als Vorlage kopieren, Vereine eintragen, in `index.html` einbinden. Das Album zeigt dann eine Ligaauswahl. Der Manager spielt weiter in der ersten Liga.
- **Kader:** nach den Listen auf sportschau.de, Stand 25.12.2026. Nach dem Wintertransferfenster von Hand nachtragen.
- **Profile:** `daten/bundesliga1-profile.js` (Bundesliga-Zahlen, Titel, Stationen) stammt aus den Profilseiten des DFB-Datencenters. Es kennt nur Vereine in Deutschland.

- **Laufleistung:** `daten/bundesliga1-laufen.js` (Kilometer pro 90 Minuten, kicker.de). Ins Quartett kommen nur Spieler, die dort stehen.
- **Spielstärken** im Manager sind erfunden (`js/kader.js`).

## Live-Daten

Tabelle und Ergebnisse kommen direkt von OpenLigaDB. Dort tragen Freiwillige ein, vor allem bei den Europapokalen können Spiele fehlen.
