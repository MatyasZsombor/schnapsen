# Proposal

## Why

Schnapsen wird regional verschieden gespielt, und auch das Kartenblatt hängt von der Region ab. Die Lehrkraft hat darauf hingewiesen; die Varianten sind bei pagat.com (https://www.pagat.com/marriage/schnaps.html) und in der deutschen Wikipedia (https://de.wikipedia.org/wiki/Schnapsen) beschrieben. Damit jedes Wirtshaus nach seinen Hausregeln spielen kann, sollen Regeln und Kartenblatt pro Tisch bzw. pro Wirtshaus wählbar sein.

## What Changes

- Regelvarianten als Tisch-Einstellung: **Weich** (Standard), **Scharf** und **Turnier**, dazu „Eigene Regeln“ aus sieben einzelnen Schaltern
- Scharf (laut Quellen): Stiche verdeckt und nicht ansehbar, kein Austauschen vor dem ersten Stich und nicht mit nur einer Karte auf dem Trumpf, Ansagen erst nach dem ersten eigenen Stich, nach dem Ansagen nur den König ausspielen
- Turnier: nach dem Zudrehen zählt der Stand des Gegners am Ende des Spiels; kein Schneider-Bummerl
- Weich: Austauschen auch mit nur einer Karte auf dem Trumpf; Schneider-Bummerl (0:7 zählt doppelt)
- Kartenblatt als Tisch-Einstellung: doppeldeutsch, einfachdeutsch (ganze Figuren, nicht gespiegelt) oder französisch
- Wer einen Tisch eröffnet, wählt Regeln und Blatt; an Wirtshaus-Tischen gelten die Hausregeln, die der Wirt festlegt
- Online-Gegnersuche nur mit den drei Vorlagen und nur unter Spielern mit gleichen Einstellungen

## Capabilities

### New Capabilities

### Modified Capabilities
- `spielregeln`: Varianten für Austauschen, Ansagen, Stiche, Wertung nach Zudrehen und Bummerl
- `spieltisch`: Tisch-Einstellungen und Gegnersuche nach Einstellungen
- `wirtshaeuser`: Hausregeln
- `oberflaeche`: drei Kartenblätter, Einstellungs-Formular, Anzeige der Einstellungen am Tisch

## Impact

- `server/src/game/rules.ts` (neu): Regeln, Vorlagen, Kartenblätter, Einlesen
- `server/src/game/engine.ts`, `server/src/game/bot.ts`: Regeln in Engine und Computergegner
- `server/src/rooms/SchnapsenRoom.ts`, `schema/GameState.ts`, `app.config.ts`: Einstellungen am Tisch, Gegnersuche nach `settings`
- `server/src/db.ts`: neue Spalte `venues.settings` (Migration beim Start); `server/src/api/router.ts`: Hausregeln lesen und ändern
- Client: `cards.ts` (drei Blätter), `i18n.ts`, `views/settings.ts` (neu), Lobby, Wirtshaus-Seiten, Spieltisch, Regelseite
