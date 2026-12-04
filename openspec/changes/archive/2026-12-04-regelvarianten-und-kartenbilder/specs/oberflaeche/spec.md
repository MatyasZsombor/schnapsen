## MODIFIED Requirements

### Requirement: Anzeige von Ereignissen
Die Oberfläche SHALL Ansagen des Gegners, „Du bist dran“, das Ergebnis jedes Spiels mit Punkten und Grund sowie das Ergebnis des Bummerls anzeigen. Der letzte Stich MUST nachträglich ansehbar sein, außer beim scharfen Schnapsen. Der Tisch-Titel MUST Regelvariante und Kartenblatt nennen.

#### Scenario: Ergebnis eines Spiels
- **WHEN** ein Spiel endet
- **THEN** zeigt die Oberfläche Gewinner, Punkte, Grund und die Augen beider Spieler

#### Scenario: Einstellungen am Tisch
- **WHEN** ein Spieler an einem scharfen Tisch mit französischen Karten sitzt
- **THEN** steht im Titel „Scharf · Französische Karten“

### Requirement: Stichstapel und Stich-Ansicht
Am Platz jedes Spielers SHALL sein Stichstapel liegen: beim weichen Schnapsen der erste Stich offen und weitere Stiche verdeckt daneben, beim scharfen Schnapsen alle Stiche verdeckt. Beim weichen Schnapsen MUST ein Klick auf den eigenen Stapel eine Ansicht mit allen eigenen Stichen, nach Stichen nummeriert, und der Summe ihrer Augen öffnen; beim scharfen Schnapsen MUST der Stapel nicht anklickbar sein.

#### Scenario: Stiche ansehen
- **WHEN** der Spieler zwei Stiche hat und auf seinen Stapel klickt
- **THEN** sieht er beide Stiche mit je zwei Karten und die Augen darin

#### Scenario: Noch kein Stich
- **WHEN** der Spieler ohne Stich auf seinen Stapel klickt
- **THEN** sagt die Ansicht, dass er noch keinen Stich hat

#### Scenario: Scharfer Stapel
- **WHEN** beim scharfen Schnapsen der Spieler Stiche hat
- **THEN** liegen alle verdeckt und der Stapel öffnet keine Ansicht

## ADDED Requirements

### Requirement: Kartenblätter
Die Oberfläche SHALL drei Kartenblätter zeichnen: doppeldeutsch (gespiegelte Figuren König, Ober, Unter), einfachdeutsch (ganze, nicht gespiegelte Figuren, Augen aufrecht) und französisch (König, Dame, Bube). Farb- und Kartennamen in Texten und die Eckbeschriftung MUST zum Blatt des Tisches passen.

#### Scenario: Ober in der Ecke
- **WHEN** ein Ober eines deutschen Blatts angezeigt wird
- **THEN** trägt er ein „O“ in der Ecke und hält sein Farbzeichen hoch

#### Scenario: Trumpffarbe
- **WHEN** Schellen Trumpf ist und die Oberfläche auf Deutsch ist
- **THEN** steht beim Talon „Trumpf: Schellen“ mit dem Schellen-Zeichen

#### Scenario: Französisch
- **WHEN** an einem Tisch mit französischen Karten Kreuz Trumpf ist
- **THEN** steht beim Talon „Trumpf: Kreuz“ und die Dame trägt auf Deutsch ein „D“, auf Englisch ein „Q“

#### Scenario: Einfachdeutsch
- **WHEN** an einem Tisch mit einfachdeutschen Karten ein König angezeigt wird
- **THEN** steht er als eine ganze Figur auf der Karte und die Eckbeschriftung unten ist aufrecht

### Requirement: Einstellungen wählen
Die Lobby SHALL ein Formular „Tisch-Einstellungen“ mit Regel-Vorlagen, den einzelnen Regeln und den drei Kartenblättern mit Vorschau anbieten; die Wahl MUST im Browser gespeichert werden. Bei eigenen Regeln MUST die Online-Gegnersuche gesperrt sein, mit einem Hinweis. Die Wirtshaus-Verwaltung MUST dasselbe Formular für die Hausregeln anbieten.

#### Scenario: Eigene Regeln und online
- **WHEN** ein Spieler eigene Regeln einstellt
- **THEN** ist „Suchen“ gesperrt und ein Hinweis nennt die drei Vorlagen

## REMOVED Requirements

### Requirement: Doppeldeutsches Blatt
**Reason**: Das Blatt ist jetzt eine Tisch-Einstellung mit drei Möglichkeiten.
**Migration**: Ersetzt durch „Kartenblätter“; doppeldeutsch bleibt der Standard.
