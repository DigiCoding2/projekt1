# Mein Lernfortschritt

Karteikarten-Lernseite mit Fortschrittsanzeige und Quiz – frei anpassbar für beliebige Fächer.

**Online:** https://digicoding2.github.io/projekt1/ (funktioniert auch auf dem Handy)

## Funktionen

- **Fächer** anlegen, umbenennen, löschen – mit eigener Farbe und Symbol
- **Themen & Karteikarten** direkt auf der Seite eintippen und bearbeiten
- **Import** von CSV-/Excel-/TXT-Dateien oder eingefügtem Text, **Export** pro Fach als CSV
- **Lernen** mit umdrehbaren Karteikarten („Nochmal üben“ / „Gewusst“)
- **Quiz** (Multiple Choice, automatisch aus den Karten erzeugt) pro Thema oder für das ganze Fach – 10, 20 oder alle Fragen
- **Backup** als JSON-Datei – damit lassen sich Inhalte und Fortschritt auf ein anderes Gerät übertragen

Alle Daten werden nur lokal im Browser gespeichert (localStorage).

## Import-Format (CSV)

Eine Karte pro Zeile, Spalten durch `;` oder Tab getrennt. Eine Kopfzeile ist optional.

```csv
Fach;Thema;Vorderseite;Rückseite
Statistik;Grundbegriffe;Was ist der Median?;Der mittlere Wert einer geordneten Datenreihe.
```

- 4 Spalten: `Fach;Thema;Vorderseite;Rückseite`
- 3 Spalten: `Thema;Vorderseite;Rückseite` (Fach wird im Import-Dialog gewählt)
- 2 Spalten: `Vorderseite;Rückseite` (Fach und Thema werden im Import-Dialog gewählt)

Aus Excel: *Speichern unter → CSV UTF-8 (Trennzeichen-getrennt)*. Karten, die es im Thema schon gibt
(gleiche Vorderseite), werden beim Import übersprungen.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Seite |
| `css/style.css` | Design |
| `js/app.js` | Logik (Ansichten, Speicher, Import/Export, Quiz) |
| `js/data.js` | Optionale Beispiel-Fächer für den Button „Beispiel-Fächer laden“ |
