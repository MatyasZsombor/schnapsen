# Proposal

## Why

Beim Ausprobieren fielen Abweichungen vom Schnapsen auf, wie es im österreichischen Wirtshaus gespielt wird: Dort wird mit doppeldeutschen Karten gespielt, der erste Stich liegt offen, man darf die eigenen Stiche ansehen, und mit nur noch einer Karte auf dem Trumpf darf nicht mehr zugedreht werden. Beim Zudrehen wurde die Trumpfkarte außerdem noch quer neben dem Talon gezeigt.

## What Changes

- Doppeldeutsches Blatt: Herz, Schellen, Eichel und Laub; Ass, Zehner, König, Ober und Unter (Ober statt Dame, Unter statt Bube)
- Zudrehen nur, solange mehr als eine Karte auf der Trumpfkarte liegt (Talon mindestens 3 Karten)
- Beim Zudrehen wird die Trumpfkarte verdeckt auf den Talon gelegt und nicht mehr gezeigt
- Der erste Stich jedes Spielers liegt offen und ist für beide sichtbar
- Ein Klick auf den eigenen Stichstapel zeigt alle eigenen Stiche mit ihren Augen

## Capabilities

### New Capabilities

### Modified Capabilities
- `spielregeln`: Kartenblatt, Bezeichnungen in Regeln und Beispielen, Bedingung für das Zudrehen
- `spieltisch`: welche Stiche wem übermittelt werden
- `oberflaeche`: Kartenbild, Talon nach dem Zudrehen, Stichstapel und Stich-Ansicht

## Impact

- `server/src/game/engine.ts`: `canClose` verlangt mehr als 2 Karten im Talon; gewonnene Karten je Spieler (`won`)
- `server/src/rooms/schema/GameState.ts`: `Player.firstTrick` (öffentlich) und `Player.won` (nur für den Besitzer)
- `client/src/cards.ts`, `client/src/i18n.ts`: neue Farbzeichen, Figuren und Namen
- `client/src/game/table.ts`, `client/src/style.css`: Stichstapel, Stich-Dialog, Talon nach dem Zudrehen
- `client/src/views/rules.ts`: Regeltexte
- Die internen Farb- und Rang-IDs (hearts, diamonds, clubs, spades; Q, J) bleiben gleich: keine Datenmigration
