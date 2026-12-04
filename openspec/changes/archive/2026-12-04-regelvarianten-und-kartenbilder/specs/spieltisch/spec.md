## MODIFIED Requirements

### Requirement: Tischarten
Das System SHALL vier Tischarten anbieten: gegen den Computer, Online-Gegner suchen, privater Tisch per Link und Tisch in einem Wirtshaus. Online-Tische und Wirtshaus-Tische MUST bei der Gegnersuche getrennt bleiben. Bei der Online-Gegnersuche MUST ein Spieler nur an Tische mit derselben Regel-Vorlage und demselben Kartenblatt kommen.

#### Scenario: Online-Gegner suchen
- **WHEN** ein Spieler einen Online-Gegner sucht und ein Online-Tisch auf einen Mitspieler wartet
- **THEN** setzt er sich an diesen Tisch und nicht an einen Wirtshaus-Tisch

#### Scenario: Privater Tisch
- **WHEN** ein Spieler einen privaten Tisch eröffnet
- **THEN** erscheint der Tisch in keiner Liste und andere kommen nur über den Einladungslink dazu

#### Scenario: Gegen den Computer
- **WHEN** ein Spieler gegen den Computer spielen will
- **THEN** beginnt das Spiel sofort mit dem Computer als Gegner

#### Scenario: Andere Regeln online
- **WHEN** ein Spieler online scharf sucht und nur ein weicher Online-Tisch wartet
- **THEN** eröffnet er einen neuen Tisch statt sich dazuzusetzen

### Requirement: Verdeckte Informationen
Das System MUST jedem Spieler nur seine eigenen Handkarten, Augen und gewonnenen Karten übermitteln; beim scharfen Schnapsen MUST es auch die gewonnenen Karten nicht übermitteln. Vom Gegner SHALL nur Kartenanzahl, Stichzahl, erster Stich (nur beim weichen Schnapsen), Spielpunkte und angesagte Ehen sichtbar sein. Die Reihenfolge des Talons MUST nur dem Server bekannt sein; nach dem Zudrehen MUST auch die Trumpfkarte nicht mehr übermittelt werden.

#### Scenario: Gegnerhand
- **WHEN** die Karten gegeben sind
- **THEN** sieht jeder Spieler seine 5 Karten und vom Gegner nur die Anzahl 5

#### Scenario: Stiche des Gegners
- **WHEN** der Gegner drei Stiche gewonnen hat
- **THEN** erhält der Spieler vom Gegner nur dessen ersten Stich und die Stichzahl 3

#### Scenario: Trumpfkarte nach dem Zudrehen
- **WHEN** der Talon zugedreht wurde
- **THEN** erhalten beide Spieler nur noch die Trumpffarbe, nicht mehr die Trumpfkarte

#### Scenario: Scharfe Stiche
- **WHEN** beim scharfen Schnapsen ein Spieler einen Stich gewinnt
- **THEN** erhält kein Spieler die Karten dieses Stichs, nur die Stichzahl

## ADDED Requirements

### Requirement: Tisch-Einstellungen
Jeder Tisch SHALL eine Regelvariante und ein Kartenblatt (doppeldeutsch, einfachdeutsch oder französisch) haben, die für beide Spieler gelten. Wer einen Tisch gegen den Computer oder einen privaten Tisch eröffnet, MUST Vorlagen oder eigene Regeln wählen können; bei der Online-Gegnersuche MUST nur eine Vorlage möglich sein. An Wirtshaus-Tischen MUST das System die Hausregeln verwenden, unabhängig von der Wahl des Spielers.

#### Scenario: Eigene Regeln privat
- **WHEN** ein Spieler mit eigenen Regeln einen privaten Tisch eröffnet
- **THEN** gelten am Tisch genau diese Regeln

#### Scenario: Wirtshaus-Tisch
- **WHEN** ein Spieler mit gewählten weichen Regeln an einen Tisch eines Wirtshauses mit scharfen Hausregeln geht
- **THEN** wird dort scharf gespielt
