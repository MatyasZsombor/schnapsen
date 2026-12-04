# spieltisch Specification

## Purpose

Beschreibt, wie zwei angemeldete Spieler an einem Tisch zusammenkommen und gemeinsam spielen: Tischarten, Sichtbarkeit der Karten, Zeitlimit, Verbindungsabbrüche und Ergebnisse.

## Requirements

### Requirement: Nur angemeldete Spieler
Das System MUST nur angemeldeten Benutzern erlauben, einen Tisch zu eröffnen oder sich an einen Tisch zu setzen.

#### Scenario: Ohne Anmeldung
- **WHEN** jemand ohne gültige Sitzung einem Tisch beitreten will
- **THEN** wird der Beitritt abgelehnt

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

### Requirement: Spielbeginn
Ein Tisch SHALL zwei Plätze haben. Sobald beide besetzt sind, MUST der Tisch für weitere Spieler gesperrt werden und das Bummerl beginnen. Ein Benutzer MUST nicht beide Plätze desselben Tisches besetzen.

#### Scenario: Zweiter Spieler setzt sich
- **WHEN** sich der zweite Spieler an einen Tisch setzt
- **THEN** werden die Karten gegeben und die Vorhand ist am Zug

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

### Requirement: Regelprüfung auf dem Server
Der Server MUST jeden Zug nach den Spielregeln prüfen und unerlaubte Züge ohne Änderung des Spielstands verwerfen.

#### Scenario: Zug außer der Reihe
- **WHEN** ein Spieler eine Karte spielt, obwohl er nicht am Zug ist
- **THEN** bleibt der Spielstand unverändert

### Requirement: Ablauf zwischen Stichen und Spielen
Ein vollständiger Stich SHALL kurz sichtbar bleiben, bevor er eingezogen wird. Nach einem Spiel MUST das Ergebnis angezeigt werden; das nächste Spiel MUST beginnen, wenn beide bereit sind oder nach 10 Sekunden.

#### Scenario: Weiter nach dem Spiel
- **WHEN** beide Spieler nach einem Spiel auf Weiter klicken
- **THEN** beginnt sofort das nächste Spiel mit gewechseltem Geber

### Requirement: Zeitlimit pro Zug
Jeder Spieler SHALL für einen Zug 45 Sekunden Zeit haben. Läuft die Zeit ab, MUST der Server einen erlaubten Zug für ihn machen.

#### Scenario: Zeit abgelaufen
- **WHEN** ein Spieler 45 Sekunden lang nicht zieht
- **THEN** spielt der Server eine erlaubte Karte für ihn

### Requirement: Verbindungsabbruch
Verliert ein Spieler die Verbindung, SHALL sein Platz 90 Sekunden lang frei gehalten werden. Kommt er zurück, MUST er seine Hand und den Spielstand wieder sehen. Ein Neuladen der Seite MUST an denselben Tisch zurückführen.

#### Scenario: Kurz getrennt
- **WHEN** ein Spieler die Verbindung verliert und innerhalb von 90 Sekunden zurückkommt
- **THEN** spielt er mit seinen Karten weiter

### Requirement: Tisch verlassen
Verlässt ein Spieler den Tisch während eines laufenden Bummerls endgültig, MUST der Gegner das Bummerl gewinnen.

#### Scenario: Aufgeben
- **WHEN** ein Spieler mitten im Bummerl den Tisch verlässt
- **THEN** gewinnt der Gegner das Bummerl

### Requirement: Revanche
Nach einem Bummerl SHALL ein neues Bummerl am selben Tisch beginnen, wenn beide Spieler Revanche wählen. Die angeschriebenen Bummerl MUST am Tisch erhalten bleiben.

#### Scenario: Revanche
- **WHEN** beide Spieler nach dem Bummerl auf Revanche klicken
- **THEN** beginnt ein neues Bummerl mit 0 Punkten und die Bummerl-Zahl bleibt stehen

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
