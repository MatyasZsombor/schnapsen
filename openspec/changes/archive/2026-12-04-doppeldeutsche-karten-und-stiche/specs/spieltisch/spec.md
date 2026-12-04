## MODIFIED Requirements

### Requirement: Verdeckte Informationen
Das System MUST jedem Spieler nur seine eigenen Handkarten, Augen und gewonnenen Karten übermitteln. Vom Gegner SHALL nur Kartenanzahl, Stichzahl, erster Stich, Spielpunkte und angesagte Ehen sichtbar sein. Die Reihenfolge des Talons MUST nur dem Server bekannt sein; nach dem Zudrehen MUST auch die Trumpfkarte nicht mehr übermittelt werden.

#### Scenario: Gegnerhand
- **WHEN** die Karten gegeben sind
- **THEN** sieht jeder Spieler seine 5 Karten und vom Gegner nur die Anzahl 5

#### Scenario: Stiche des Gegners
- **WHEN** der Gegner drei Stiche gewonnen hat
- **THEN** erhält der Spieler vom Gegner nur dessen ersten Stich und die Stichzahl 3

#### Scenario: Trumpfkarte nach dem Zudrehen
- **WHEN** der Talon zugedreht wurde
- **THEN** erhalten beide Spieler nur noch die Trumpffarbe, nicht mehr die Trumpfkarte
