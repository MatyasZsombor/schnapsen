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

### Requirement: Kartenbezeichnung
Die Karten SHALL französische Farben (Herz, Karo, Kreuz, Pik) zeigen. Auf Deutsch MUST die Eckbeschriftung A, 10, K, D und B lauten, auf Englisch A, 10, K, Q und J.

#### Scenario: Dame auf Deutsch
- **WHEN** die Oberfläche auf Deutsch ist
- **THEN** trägt die Dame ein „D“ in der Ecke

### Requirement: Klassischer Spieltisch
Der Spieltisch SHALL wie ein klassischer Kartentisch aussehen: grüner Filz mit Holzrand, Gegnerhand oben verdeckt, eigene Hand unten, Talon mit querliegender Trumpfkarte, Stich in der Mitte und eine Bummerl-Tafel mit den Punkten bis 7.

#### Scenario: Spielansicht
- **WHEN** ein Spiel läuft
- **THEN** sieht der Spieler Tisch, beide Hände, Talon, Trumpf, Stich und Bummerl-Tafel

### Requirement: Spielbare Karten
Wenn der Spieler am Zug ist, MUST die Oberfläche nur die erlaubten Karten anklickbar machen und die übrigen abgedunkelt zeigen. Ein Zeitbalken SHALL die verbleibende Zugzeit zeigen.

#### Scenario: Farbzwang sichtbar
- **WHEN** Farbzwang gilt und der Spieler Herz bedienen muss
- **THEN** sind nur seine erlaubten Herz-Karten anklickbar

### Requirement: Aktionen am Tisch
Ist eine Ehe ansagbar, MUST ein Klick auf König oder Dame fragen, ob angesagt werden soll. Austauschen und Zudrehen SHALL nur als Knöpfe erscheinen, wenn sie erlaubt sind; Zudrehen MUST eine Bestätigung verlangen.

#### Scenario: Ansage-Frage
- **WHEN** der Spieler am Ausspielen König und Dame einer Farbe hält und den König anklickt
- **THEN** fragt die Oberfläche, ob er 20 bzw. 40 ansagen oder ohne Ansage spielen will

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
