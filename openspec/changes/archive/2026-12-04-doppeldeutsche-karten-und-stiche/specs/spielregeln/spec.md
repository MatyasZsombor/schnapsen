## MODIFIED Requirements

### Requirement: Kartenspiel und Augen
Das Spiel SHALL mit 20 doppeldeutschen Karten gespielt werden: Ass, Zehner, König, Ober und Unter in den Farben Herz, Schellen, Eichel und Laub. Die Augen MUST Ass 11, Zehner 10, König 4, Ober 3 und Unter 2 betragen.

#### Scenario: Augen eines Stichs
- **WHEN** ein Stich aus Herz-Ass und Herz-König besteht
- **THEN** bekommt der Gewinner des Stichs 15 Augen

#### Scenario: Ober und Unter
- **WHEN** ein Stich aus Laub-Ober und Laub-Unter besteht
- **THEN** bekommt der Gewinner des Stichs 5 Augen

### Requirement: Stichentscheidung
Die höhere Karte der ausgespielten Farbe SHALL den Stich gewinnen. Eine Trumpfkarte MUST jede Karte einer anderen Farbe stechen. Eine Karte einer anderen Farbe ohne Trumpf MUST den Stich verlieren.

#### Scenario: Trumpf sticht
- **WHEN** Herz-Ass ausgespielt wird, Eichel Trumpf ist und der Gegner Eichel-Unter legt
- **THEN** gewinnt der Gegner den Stich

#### Scenario: Fremde Farbe verliert
- **WHEN** Herz-Unter ausgespielt wird und der Gegner Laub-Ass legt, ohne dass Laub Trumpf ist
- **THEN** gewinnt der Ausspieler den Stich

### Requirement: Farb- und Stichzwang
Ist der Talon leer oder zugedreht, MUST der zweite Spieler die ausgespielte Farbe bedienen und den Stich gewinnen, wenn er kann. Ohne die Farbe MUST er mit Trumpf stechen, wenn er Trumpf hat. Sonst darf er jede Karte legen.

#### Scenario: Überstechen in Farbe
- **WHEN** der Talon leer ist, Herz-König ausgespielt wird und der Gegner Herz-Ass und Herz-Unter hat
- **THEN** darf der Gegner nur Herz-Ass legen

#### Scenario: Bedienen ohne Überstechen
- **WHEN** der Talon leer ist, Herz-Ass ausgespielt wird und der Gegner nur Herz-Unter in Herz hat
- **THEN** muss der Gegner Herz-Unter legen

#### Scenario: Trumpfzwang
- **WHEN** der Talon leer ist, Herz ausgespielt wird und der Gegner kein Herz, aber Trumpf hat
- **THEN** darf der Gegner nur Trumpfkarten legen

### Requirement: Ansagen (20er und 40er)
Wer am Ausspielen ist und König und Ober derselben Farbe hält, SHALL diese Ehe ansagen dürfen und MUST dann eine der beiden Karten ausspielen. Eine Ehe zählt 20 Augen, in Trumpf 40. Die Augen MUST erst gutgeschrieben werden, wenn der Spieler mindestens einen Stich hat.

#### Scenario: 20er vor dem ersten Stich
- **WHEN** ein Spieler ohne Stich einen 20er ansagt
- **THEN** werden die 20 Augen vorgemerkt und mit seinem ersten Stich gutgeschrieben

#### Scenario: Ansage mit falscher Karte
- **WHEN** ein Spieler eine Ehe ansagt, aber eine andere Karte als König oder Ober dieser Farbe spielt
- **THEN** wird der Zug abgelehnt

### Requirement: Trumpf austauschen
Wer am Ausspielen ist und den Trumpf-Unter hält, SHALL ihn gegen die offene Trumpfkarte tauschen dürfen, solange der Talon offen ist und mehr als zwei Karten enthält.

#### Scenario: Austausch erlaubt
- **WHEN** ein Spieler am Ausspielen den Trumpf-Unter hält und der Talon 4 Karten hat
- **THEN** nimmt er die offene Trumpfkarte auf und der Unter liegt offen unter dem Talon

#### Scenario: Austausch zu spät
- **WHEN** der Talon nur noch 2 Karten hat
- **THEN** ist der Austausch nicht erlaubt

### Requirement: Zudrehen
Wer am Ausspielen ist, SHALL den Talon zudrehen dürfen, solange er offen ist und mehr als eine Karte auf der Trumpfkarte liegt, der Talon also mindestens 3 Karten enthält. Beim Zudrehen MUST die Trumpfkarte verdeckt auf den Talon gelegt werden. Danach MUST nicht mehr gezogen werden und es MUST Farb- und Stichzwang gelten. Augen und Stiche des Gegners zum Zeitpunkt des Zudrehens MUST für die Wertung festgehalten werden.

#### Scenario: Zugedreht
- **WHEN** ein Spieler zudreht
- **THEN** wird nach den folgenden Stichen nicht mehr gezogen und die Trumpfkarte liegt verdeckt auf dem Talon

#### Scenario: Nur eine Karte auf dem Trumpf
- **WHEN** der Talon nur noch 2 Karten hat (eine Karte auf der Trumpfkarte)
- **THEN** ist Zudrehen nicht erlaubt

## ADDED Requirements

### Requirement: Gewonnene Stiche
Jeder Spieler SHALL seine gewonnenen Stiche behalten. Der erste Stich jedes Spielers MUST offen liegen, damit beide Spieler sehen, wer schon einen Stich hat. Seine eigenen Stiche SHALL ein Spieler jederzeit ansehen dürfen.

#### Scenario: Erster Stich offen
- **WHEN** ein Spieler seinen ersten Stich gewinnt
- **THEN** sehen beide Spieler die zwei Karten dieses Stichs

#### Scenario: Eigene Stiche ansehen
- **WHEN** ein Spieler drei Stiche gewonnen hat und sie ansehen will
- **THEN** sieht er alle sechs Karten, nach Stichen geordnet
