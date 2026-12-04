## MODIFIED Requirements

### Requirement: Tischarten
Das System SHALL vier Tischarten anbieten: gegen den Computer, Online-Gegner suchen, privater Tisch per Link und Tisch in einem Wirtshaus. Online-Tische und Wirtshaus-Tische MUST bei der Gegnersuche getrennt bleiben. Ein Computergegner MUST an Wirtshaus-Tischen abgelehnt werden.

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
- **WHEN** ein Spieler mit scharfen Tisch-Einstellungen online sucht und ein Online-Tisch wartet
- **THEN** setzt er sich dazu, und es wird nach den weichen Online-Regeln gespielt

#### Scenario: Computer im Wirtshaus
- **WHEN** jemand einen Tisch gegen den Computer in einem Wirtshaus eröffnen will
- **THEN** wird das abgelehnt

### Requirement: Ergebnisse speichern
Ein beendetes Bummerl zwischen zwei Menschen MUST mit seiner Tischart gespeichert werden (online, privat oder Wirtshaus), bei einem Wirtshaus-Tisch zusammen mit dem Wirtshaus. Nur Online-Spiele MUST Siege und Niederlagen des Kontos ändern. Spiele gegen den Computer MUST nicht gewertet werden.

#### Scenario: Wertung
- **WHEN** ein Bummerl zwischen zwei Menschen an einem Online-Tisch endet
- **THEN** steigt beim Gewinner die Zahl der Siege und beim Verlierer die Zahl der Niederlagen um 1

#### Scenario: Privater Tisch
- **WHEN** ein Bummerl an einem privaten Tisch endet
- **THEN** wird es gespeichert, ändert aber Siege und Niederlagen nicht

### Requirement: Tisch-Einstellungen
Jeder Tisch SHALL eine Regelvariante und ein Kartenblatt (doppeldeutsch, einfachdeutsch oder französisch) haben. Wer einen Tisch gegen den Computer oder einen privaten Tisch eröffnet, MUST Vorlagen oder eigene Regeln wählen können. Online-Tische MUST immer nach den weichen Regeln spielen; das Kartenblatt wählt dort jeder Spieler für sich. An Wirtshaus-Tischen MUST das System die Hausregeln verwenden.

#### Scenario: Eigene Regeln privat
- **WHEN** ein Spieler mit eigenen Regeln einen privaten Tisch eröffnet
- **THEN** gelten am Tisch genau diese Regeln

#### Scenario: Wirtshaus-Tisch
- **WHEN** ein Spieler mit gewählten weichen Regeln an einen Tisch eines Wirtshauses mit scharfen Hausregeln geht
- **THEN** wird dort scharf gespielt

#### Scenario: Online
- **WHEN** zwei Spieler mit unterschiedlichen Einstellungen online suchen
- **THEN** spielen sie gemeinsam nach den weichen Regeln, jeder mit seinem Kartenblatt
