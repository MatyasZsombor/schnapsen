# Proposal

## Why

An den Tischen eines Wirtshauses soll man im Wirtshaus sitzen und nicht von zu Hause spielen. Bisher konnte man über die öffentliche Wirtshaus-Liste oder den Link in jedes Wirtshaus wechseln. Außerdem sollen Wirtshaus-Konten nur der Verwaltung dienen und nicht im Online-Spiel mitspielen.

## What Changes

- Der QR-Code enthält einen geheimen Schlüssel. Nur wer ihn scannt, bekommt eine Anmeldung im Wirtshaus („Check-in“) für 8 Stunden; ohne sie zeigt die Wirtshaus-Seite nur den Hinweis, den QR-Code im Lokal zu scannen
- Der Server verlangt den Check-in für die Wirtshaus-Seite, die Tischliste und jeden Wirtshaus-Tisch (auch per Einladungslink)
- Der Wirt kann einen neuen QR-Code erzeugen; der alte und alle bisherigen Check-ins werden ungültig
- Die öffentliche Wirtshaus-Liste und alle Links vom Hauptbereich in ein Wirtshaus fallen weg (auch in der Werbung)
- Zwei Kontoarten: Spielerkonten spielen; Wirtshaus-Konten (aus der Wirtshaus-Registrierung) verwalten nur, können nicht spielen und kein Pro buchen
- Spielerkonten können kein Wirtshaus besitzen; bestehende Besitzer werden zu Wirtshaus-Konten

## Capabilities

### New Capabilities

### Modified Capabilities
- `benutzerkonten`: Kontoarten
- `wirtshaeuser`: Zugang nur per QR-Code im Lokal, keine öffentliche Liste, Wirtshaus-Konten
- `werbung-und-abos`: Werbung ohne Link ins Wirtshaus; Pro nur für Spieler

## Impact

- `server/src/db.ts`: Spalten `users.role`, `venues.access_key`, Tabelle `checkins`
- `server/src/auth.ts`, `server/src/api/router.ts`, `server/src/rooms/SchnapsenRoom.ts`
- `client/src/area.ts`, `client/src/api.ts`, `client/src/main.ts`, `client/src/game/connection.ts`
- `client/src/views/venue.ts`, `manage.ts`, `owner.ts` (neu), `lobby.ts`, `account.ts`, `register-venue.ts`; `venues.ts` entfernt
