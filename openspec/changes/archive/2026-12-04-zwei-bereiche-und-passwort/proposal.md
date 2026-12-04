# Proposal

## Why

Spieler brauchen einen Weg zurück, wenn sie ihr Passwort vergessen; dafür braucht jedes Konto eine E-Mail-Adresse. Außerdem sollen das allgemeine Online-Spiel und die Wirtshäuser klar getrennt sein: Jedes Wirtshaus hat seinen eigenen Bereich mit eigenen Tischen und Hausregeln, wir betreiben das Online-Spiel mit Rangliste. Für Rangliste und Online-Spiel muss klar sein, nach welchen Regeln gespielt wird. Die Regelseite soll die Varianten zeigen.

## What Changes

- Registrierung mit Pflicht-E-Mail; Anmeldung mit Benutzername oder E-Mail
- Passwort zurücksetzen per einmaligem Link (1 Stunde gültig); danach sind alle Sitzungen beendet
- Im Konto E-Mail und Passwort ändern, nur mit dem aktuellen Passwort
- E-Mail-Versand über SMTP; ohne SMTP in der Entwicklung (oder mit `MAIL_DEMO=1`) ins Server-Log
- Zwei Bereiche, ein Konto und eine Datenbank für beide:
  - **Hauptbereich**: gegen den Computer, Online-Gegner, privater Tisch, allgemeine Rangliste
  - **Wirtshaus-Bereich** (über Link oder QR-Code): nur die Tische des Wirtshauses, seine Hausregeln und Stammgäste; kein Online-Spiel, kein Computergegner
- Eigene Registrierung für Wirtshäuser: Wirtshaus und Konto in einem Schritt
- Online-Spiel immer nach den weichen Regeln; das Kartenblatt wählt jeder für sich
- Die allgemeine Rangliste zählt nur Online-Spiele; Wirtshaus-Spiele zählen in der Stammgast-Rangliste
- Regelseite mit Vergleichstabelle der Varianten, den drei Kartenblättern und den Regeln, die gerade gelten

## Capabilities

### New Capabilities

### Modified Capabilities
- `benutzerkonten`: E-Mail, Passwort zurücksetzen, Kontodaten ändern, Rangliste nur online
- `wirtshaeuser`: eigener Bereich, eigene Registrierung
- `spieltisch`: feste Online-Regeln, kein Computer im Wirtshaus, Wertung nach Tischart
- `oberflaeche`: Regelseite mit Varianten

## Impact

- `server/src/mail.ts` (neu), `server/src/config.ts`: E-Mail-Versand
- `server/src/db.ts`: Spalte `users.email`, Tabelle `password_resets`, Spalte `matches.kind`
- `server/src/auth.ts`, `server/src/api/router.ts`: neue Endpunkte `/auth/forgot`, `/auth/reset`, `PATCH /me`, `/venues/register`
- `server/src/rooms/SchnapsenRoom.ts`, `server/src/game/rules.ts`: Online-Regeln, Wertung
- `client/src/area.ts` (neu), `client/src/main.ts`: zwei Bereiche
- `client/src/views/auth.ts`, `account.ts`, `register-venue.ts` (neu), `rules.ts`, `lobby.ts`, `venue.ts`, `venues.ts`, `ranking.ts`
