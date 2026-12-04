## MODIFIED Requirements

### Requirement: Klassischer Spieltisch
Der Spieltisch SHALL wie ein klassischer Kartentisch aussehen: grüner Filz mit Holzrand, Gegnerhand oben verdeckt, eigene Hand unten, Talon mit querliegender Trumpfkarte, Stich in der Mitte, die Stichstapel beider Spieler und eine Bummerl-Tafel mit den Punkten bis 7. Nach dem Zudrehen MUST der Talon nur verdeckte Karten zeigen.

#### Scenario: Spielansicht
- **WHEN** ein Spiel läuft
- **THEN** sieht der Spieler Tisch, beide Hände, Talon, Trumpf, Stich, Stichstapel und Bummerl-Tafel

#### Scenario: Talon nach dem Zudrehen
- **WHEN** ein Spieler zudreht
- **THEN** verschwindet die querliegende Trumpfkarte und der Talon zeigt nur Kartenrückseiten mit dem Hinweis „Zugedreht“

### Requirement: Aktionen am Tisch
Ist eine Ehe ansagbar, MUST ein Klick auf König oder Ober fragen, ob angesagt werden soll. Austauschen und Zudrehen SHALL nur als Knöpfe erscheinen, wenn sie erlaubt sind; Zudrehen MUST eine Bestätigung verlangen.

#### Scenario: Ansage-Frage
- **WHEN** der Spieler am Ausspielen König und Ober einer Farbe hält und den König anklickt
- **THEN** fragt die Oberfläche, ob er 20 bzw. 40 ansagen oder ohne Ansage spielen will

#### Scenario: Kein Zudrehen-Knopf
- **WHEN** der Talon nur noch 2 Karten hat
- **THEN** erscheint kein Knopf „Zudrehen“

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: Kartenbezeichnung
**Reason**: Das Spiel nutzt jetzt das doppeldeutsche Blatt statt französischer Farben; Dame und Bube gibt es nicht mehr.
**Migration**: Ersetzt durch die Anforderung „Doppeldeutsches Blatt“. Die internen Karten-IDs bleiben gleich.
