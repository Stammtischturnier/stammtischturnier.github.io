# Stammtisch-Turnier

Live-Seite fürs Stammtischturnier: https://stammtischturnier.github.io/

## Für den Veranstalter

1. `vorlage/stammtisch-turnier.xlsx` in Google Drive hochladen und mit Google Tabellen öffnen
   (Datei → Als Google Tabellen speichern).
2. Freigeben → „Jeder mit dem Link“ → **Betrachter**.
3. Die ID aus der Adresse (`/d/<ID>/edit`) in `src/data/config.ts` bei `SHEET_ID` eintragen und pushen.
4. Am Turniertag nur noch Teams und Ergebnisse eintragen.
   Die Seite aktualisiert sich alle 2 Minuten selbst, solange sie sichtbar ist.

Blattnamen und Spaltenüberschriften nicht ändern.

Nach dem Turnier den Sieger in `src/data/history.ts` bei `PAST_WINNERS` ganz oben eintragen und pushen.

- Ergebnisse nur im Blatt `Spielplan` in die gelben Spalten `Tore A` und `Tore B` eintragen, zwei Zahlen in zwei Zellen (nie `6:5` in eine Zelle – Google Tabellen macht daraus eine Uhrzeit). K.-o.-Spiele mit Neunmeterschießen als Gesamtergebnis inklusive Neunmeter, z. B. `6` und `5`. Wurde das Spiel im Neunmeterschießen entschieden, trägst du in der gelben Spalte `n.N.` ein `x` ein.
- Teamnamen stehen im Blatt `Teams` in der Spalte `Team`, ein Los bei Bedarf in `Los`. `Code` und `Gruppe` nicht ändern.
- Optional: Eine Zeile `Ort` im Blatt `Einstellungen` (Spalte `Feld` = `Ort`, `Wert` = Veranstaltungsort) zeigt den Ort auf der Seite an.
- Alles andere rechnet die Tabelle selbst: Gruppen A/B, K.-o.-Paarungen, Turnierbaum und Endplatzierung. Die Webseite zeigt es nur an. Graue Rechenhilfe und Formelzellen nicht überschreiben.

- Spieldauer im Blatt `Einstellungen` ist die Gesamtzeit beider Hälften: `14` = 2 × 7 Minuten, `Spieldauer Finalrunde (Min.)` `16` = 2 × 8 Minuten. Danach richten sich die Regeln; der Abstand der Finalspiele steht in `Abstand Finalrunde (Min.)`.
- `Verzug (Min.)` im Blatt `Einstellungen` bleibt normalerweise leer. `15` zeigt alle offenen Spiele 15 Minuten später an, `-10` zehn Minuten früher. Danach wieder löschen.

### Nach dem Upload prüfen

1. Die Zeiten im Spielplan beginnen mit der Startzeit (Gruppenspiele im Abstand Spieldauer + Pause, Finalrunde im `Abstand Finalrunde`).
2. Nach dem Eintragen von zwei Test-Ergebnissen erscheinen die Sieger und die Gruppentabelle ändert sich.
3. Ist eine Gruppe vollständig eingetragen, steht im Halbfinale ein echter Teamname.
4. Die Webseite zeigt nach höchstens 2 Minuten (oder nach Tippen auf Aktualisieren) dieselbe Tabelle.
5. Test-Ergebnisse wieder löschen.

## Entwicklung

    npm install
    npm run dev        # http://localhost:5173/ (ohne SHEET_ID mit Demo-Daten)
    npm test
    npm run check
    npm run template   # Vorlage neu erzeugen
    npm run demo       # Demo-CSVs aus der Vorlage neu rechnen
    npm run qr         # public/qr.svg neu erzeugen

Einmalig im Repo: Repository öffentlich stellen und unter Settings → Pages → Source „GitHub Actions“ wählen.

## Aushang

Die druckfertige A4-Seite mit QR-Code liegt unter `https://stammtischturnier.github.io/aushang.html` (Knopf „Drucken“). Der QR-Code `public/qr.svg` wird mit `npm run qr` erzeugt.

## Lizenzen

- Logo: Ball-Icon „soccer-ball“ aus [Iconoir](https://github.com/iconoir-icons/iconoir) (MIT-Lizenz).
- Schriften Switzer und Sentient: [Fontshare](https://www.fontshare.com/) (ITF Free Font License), lokal in `src/fonts/`.
