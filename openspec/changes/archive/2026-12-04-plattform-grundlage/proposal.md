# Proposal

## Why

Schnapsen ist das klassische Kartenspiel der österreichischen Wirtshäuser, aber online gibt es kaum Angebote, bei denen ein Wirtshaus selbst Gastgeber ist. Diese Plattform lässt Gäste online zu zweit schnapsen und gibt Wirten eigene Tische, eine Stammtisch-Rangliste und gegen eine kleine Gebühr eigene Werbeflächen.

## What Changes

- Vollständige Regeln des österreichischen Schnapsens (20 Karten, 66 Augen, 20er/40er, Trumpf austauschen, Zudrehen, Bummerl bis 7) mit Computergegner
- Mehrspieler-Tische in Echtzeit: Online-Gegner, private Tische per Link und Tische im Wirtshaus
- Einfache Benutzerkonten mit Anmeldung, Siegen und Niederlagen sowie einer Rangliste
- Wirtshaus-Seiten mit QR-Code, offenen Tischen und Stammtisch-Rangliste
- Kostenpflichtiges Werbepaket für Wirtshäuser: eigene Kartenrückseite, eigener Tischhintergrund, Werbespruch und Link
- Kostenpflichtiges Pro-Abo für Spieler: keine Werbung, immer das klassische Design
- Oberfläche im klassischen Kartenspiel-Stil, Hauptsprache Deutsch, zusätzlich Englisch

## Capabilities

### New Capabilities
- `spielregeln`: Regeln des Schnapsens zu zweit, Wertung und Bummerl
- `spieltisch`: Tische, Spielerzuordnung, Computergegner, Zeitlimit und Verbindungsabbrüche
- `benutzerkonten`: Registrierung, Anmeldung, Sitzungen und Bilanz
- `wirtshaeuser`: Wirtshaus-Seiten, Tische im Wirtshaus, Stammtisch-Rangliste und Verwaltung
- `werbung-und-abos`: Werbepaket für Wirtshäuser, Pro-Abo für Spieler und Zahlungen
- `oberflaeche`: Sprache, klassisches Erscheinungsbild und Bedienung des Spieltisches

### Modified Capabilities

## Impact

- Neuer Server (Node.js, Colyseus, Express, SQLite) und neuer Browser-Client (HTML, TypeScript, Vite)
- Externe Abhängigkeit: Stripe für Zahlungen (optional, ohne Schlüssel Testmodus in der Entwicklung)
- Speicherung von Benutzerdaten und hochgeladenen Bildern in einem Datenverzeichnis
