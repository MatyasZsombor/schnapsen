# oberflaeche Specification

## Purpose

Legt fest, wie die Oberfläche aussieht und bedient wird: deutschsprachig, im Stil klassischer Schnapsen-Spiele, auf Computer und Handy.

## Requirements

### Requirement: Sprache
Die Oberfläche SHALL Deutsch als Hauptsprache verwenden und beim ersten Besuch auf Deutsch erscheinen. Englisch MUST umschaltbar sein; die Wahl MUST im Browser gespeichert werden.

#### Scenario: Erster Besuch
- **WHEN** jemand die Seite zum ersten Mal öffnet
- **THEN** ist sie auf Deutsch

#### Scenario: Umschalten
- **WHEN** jemand auf „English“ klickt
- **THEN** erscheint die Seite auf Englisch, auch beim nächsten Besuch

### Requirement: Klassischer Spieltisch
Der Spieltisch SHALL wie ein klassischer Kartentisch aussehen: grüner Filz mit Holzrand, Gegnerhand oben verdeckt, eigene Hand unten, Talon mit querliegender Trumpfkarte, Stich in der Mitte, die Stichstapel beider Spieler und eine Bummerl-Tafel mit den Punkten bis 7. Nach dem Zudrehen MUST der Talon nur verdeckte Karten zeigen.

#### Scenario: Spielansicht
- **WHEN** ein Spiel läuft
- **THEN** sieht der Spieler Tisch, beide Hände, Talon, Trumpf, Stich, Stichstapel und Bummerl-Tafel

#### Scenario: Talon nach dem Zudrehen
- **WHEN** ein Spieler zudreht
- **THEN** verschwindet die querliegende Trumpfkarte und der Talon zeigt nur Kartenrückseiten mit dem Hinweis „Zugedreht“

### Requirement: Spielbare Karten
Wenn der Spieler am Zug ist, MUST die Oberfläche nur die erlaubten Karten anklickbar machen und die übrigen abgedunkelt zeigen. Ein Zeitbalken SHALL die verbleibende Zugzeit zeigen.

#### Scenario: Farbzwang sichtbar
- **WHEN** Farbzwang gilt und der Spieler Herz bedienen muss
- **THEN** sind nur seine erlaubten Herz-Karten anklickbar

### Requirement: Aktionen am Tisch
Ist eine Ehe ansagbar, MUST ein Klick auf König oder Ober fragen, ob angesagt werden soll. Austauschen und Zudrehen SHALL nur als Knöpfe erscheinen, wenn sie erlaubt sind; Zudrehen MUST eine Bestätigung verlangen.

#### Scenario: Ansage-Frage
- **WHEN** der Spieler am Ausspielen König und Ober einer Farbe hält und den König anklickt
- **THEN** fragt die Oberfläche, ob er 20 bzw. 40 ansagen oder ohne Ansage spielen will

#### Scenario: Kein Zudrehen-Knopf
- **WHEN** der Talon nur noch 2 Karten hat
- **THEN** erscheint kein Knopf „Zudrehen“

### Requirement: Anzeige von Ereignissen
Die Oberfläche SHALL Ansagen des Gegners, „Du bist dran“, das Ergebnis jedes Spiels mit Punkten und Grund sowie das Ergebnis des Bummerls anzeigen. Der letzte Stich MUST nachträglich ansehbar sein.

#### Scenario: Ergebnis eines Spiels
- **WHEN** ein Spiel endet
- **THEN** zeigt die Oberfläche Gewinner, Punkte, Grund und die Augen beider Spieler

### Requirement: Handy und Computer
Alle Seiten SHALL auf Bildschirmen ab 360 Pixel Breite bedienbar sein. Wer reduzierte Bewegung eingestellt hat, MUST keine Animationen sehen.

#### Scenario: Handy
- **WHEN** jemand auf einem Handy spielt
- **THEN** passen Tisch, Hand und Bummerl-Tafel auf den Bildschirm ohne waagrechtes Scrollen

### Requirement: Spielregeln
Die Oberfläche SHALL eine Seite mit den Spielregeln auf Deutsch und Englisch anbieten.

#### Scenario: Regeln lesen
- **WHEN** jemand „Regeln“ öffnet
- **THEN** sieht er Karten, Augen, Ablauf, Ansagen, Zudrehen und Wertung erklärt

### Requirement: Doppeldeutsches Blatt
Die Karten SHALL als doppeldeutsches Blatt mit den Farbzeichen Herz, Schellen, Eichel und Laub gezeichnet sein; König, Ober und Unter MUST als gespiegelte Figuren erscheinen. Die Eckbeschriftung MUST A, 10, K, O und U lauten. Auf Deutsch MUST die Farben Herz, Schellen, Eichel und Laub heißen, auf Englisch hearts, bells, acorns und leaves.

#### Scenario: Ober in der Ecke
- **WHEN** ein Ober angezeigt wird
- **THEN** trägt er ein „O“ in der Ecke und hält sein Farbzeichen hoch

#### Scenario: Trumpffarbe
- **WHEN** Schellen Trumpf ist und die Oberfläche auf Deutsch ist
- **THEN** steht beim Talon „Trumpf: Schellen“ mit dem Schellen-Zeichen

### Requirement: Stichstapel und Stich-Ansicht
Am Platz jedes Spielers SHALL sein Stichstapel liegen: der erste Stich offen, weitere Stiche verdeckt daneben. Ein Klick auf den eigenen Stapel MUST eine Ansicht mit allen eigenen Stichen, nach Stichen nummeriert, und der Summe ihrer Augen öffnen.

#### Scenario: Stiche ansehen
- **WHEN** der Spieler zwei Stiche hat und auf seinen Stapel klickt
- **THEN** sieht er beide Stiche mit je zwei Karten und die Augen darin

#### Scenario: Noch kein Stich
- **WHEN** der Spieler ohne Stich auf seinen Stapel klickt
- **THEN** sagt die Ansicht, dass er noch keinen Stich hat
