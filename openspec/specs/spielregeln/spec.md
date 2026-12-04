# spielregeln Specification

## Purpose

Legt fest, wie eine Partie Schnapsen zu zweit nach österreichischen Regeln abläuft: Geben, Stiche, Ansagen, Zudrehen, Wertung und das Bummerl bis 7 Punkte.

## Requirements

### Requirement: Kartenspiel und Augen
Das Spiel SHALL mit 20 doppeldeutschen Karten gespielt werden: Ass, Zehner, König, Ober und Unter in den Farben Herz, Schellen, Eichel und Laub. Die Augen MUST Ass 11, Zehner 10, König 4, Ober 3 und Unter 2 betragen.

#### Scenario: Augen eines Stichs
- **WHEN** ein Stich aus Herz-Ass und Herz-König besteht
- **THEN** bekommt der Gewinner des Stichs 15 Augen

#### Scenario: Ober und Unter
- **WHEN** ein Stich aus Laub-Ober und Laub-Unter besteht
- **THEN** bekommt der Gewinner des Stichs 5 Augen

### Requirement: Geben
Zu Beginn jedes Spiels SHALL jeder Spieler 5 Karten erhalten. Die übrigen 10 Karten MUST den Talon bilden, dessen unterste Karte offen liegt und die Trumpffarbe bestimmt. Die Vorhand (nicht der Geber) MUST zuerst ausspielen.

#### Scenario: Neues Spiel
- **WHEN** ein Spiel beginnt
- **THEN** hat jeder Spieler 5 Karten, der Talon 10 Karten und die Vorhand ist am Zug

### Requirement: Stichentscheidung
Die höhere Karte der ausgespielten Farbe SHALL den Stich gewinnen. Eine Trumpfkarte MUST jede Karte einer anderen Farbe stechen. Eine Karte einer anderen Farbe ohne Trumpf MUST den Stich verlieren.

#### Scenario: Trumpf sticht
- **WHEN** Herz-Ass ausgespielt wird, Eichel Trumpf ist und der Gegner Eichel-Unter legt
- **THEN** gewinnt der Gegner den Stich

#### Scenario: Fremde Farbe verliert
- **WHEN** Herz-Unter ausgespielt wird und der Gegner Laub-Ass legt, ohne dass Laub Trumpf ist
- **THEN** gewinnt der Ausspieler den Stich

### Requirement: Ziehen vom Talon
Solange der Talon offen ist, SHALL nach jedem Stich zuerst der Gewinner und dann der Verlierer eine Karte ziehen. Die offene Trumpfkarte MUST als letzte gezogen werden. Der Gewinner des Stichs MUST als Nächster ausspielen.

#### Scenario: Gewinner zieht zuerst
- **WHEN** ein Stich bei offenem Talon gewonnen wird
- **THEN** zieht der Gewinner die oberste Karte, der Verlierer die nächste, und der Gewinner spielt aus

### Requirement: Freies Zugeben bei offenem Talon
Solange der Talon offen ist und noch Karten enthält, SHALL der zweite Spieler jede beliebige Karte zugeben dürfen.

#### Scenario: Keine Farbpflicht
- **WHEN** der Talon offen ist und Herz ausgespielt wird
- **THEN** darf der Gegner jede Karte seiner Hand legen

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
Wer am Ausspielen ist und König und Ober derselben Farbe hält, SHALL diese Ehe ansagen dürfen und MUST dann eine der beiden Karten ausspielen. Eine Ehe zählt 20 Augen, in Trumpf 40. Die Augen MUST erst gutgeschrieben werden, wenn der Spieler mindestens einen Stich hat. Beim scharfen Schnapsen MUST eine Ansage erst nach dem ersten eigenen Stich möglich sein, und es MUST der König ausgespielt werden.

#### Scenario: 20er vor dem ersten Stich
- **WHEN** ein Spieler ohne Stich einen 20er ansagt
- **THEN** werden die 20 Augen vorgemerkt und mit seinem ersten Stich gutgeschrieben

#### Scenario: Ansage mit falscher Karte
- **WHEN** ein Spieler eine Ehe ansagt, aber eine andere Karte als König oder Ober dieser Farbe spielt
- **THEN** wird der Zug abgelehnt

#### Scenario: Scharf ohne Stich
- **WHEN** beim scharfen Schnapsen ein Spieler ohne Stich König und Ober einer Farbe hält
- **THEN** darf er nicht ansagen

#### Scenario: Scharf mit dem Ober
- **WHEN** beim scharfen Schnapsen ein Spieler ansagt und den Ober ausspielen will
- **THEN** wird der Zug abgelehnt

### Requirement: Trumpf austauschen
Wer am Ausspielen ist und den Trumpf-Unter hält, SHALL ihn gegen die offene Trumpfkarte tauschen dürfen, solange der Talon offen ist und mindestens eine Karte auf der Trumpfkarte liegt. Beim scharfen Schnapsen MUST der Tausch erst nach dem ersten Stich des Spiels und nur bei mindestens zwei Karten auf der Trumpfkarte erlaubt sein.

#### Scenario: Austausch erlaubt
- **WHEN** ein Spieler am Ausspielen den Trumpf-Unter hält und der Talon 4 Karten hat
- **THEN** nimmt er die offene Trumpfkarte auf und der Unter liegt offen unter dem Talon

#### Scenario: Austausch zu spät
- **WHEN** beim scharfen Schnapsen der Talon nur noch 2 Karten hat
- **THEN** ist der Austausch nicht erlaubt

#### Scenario: Weich mit einer Karte auf dem Trumpf
- **WHEN** beim weichen Schnapsen der Talon nur noch 2 Karten hat
- **THEN** ist der Austausch erlaubt, Zudrehen aber nicht

#### Scenario: Scharf vor dem ersten Stich
- **WHEN** beim scharfen Schnapsen die Vorhand vor dem ersten Ausspielen den Trumpf-Unter hält
- **THEN** ist der Austausch nicht erlaubt

### Requirement: Zudrehen
Wer am Ausspielen ist, SHALL den Talon zudrehen dürfen, solange er offen ist und mehr als eine Karte auf der Trumpfkarte liegt, der Talon also mindestens 3 Karten enthält. Beim Zudrehen MUST die Trumpfkarte verdeckt auf den Talon gelegt werden. Danach MUST nicht mehr gezogen werden und es MUST Farb- und Stichzwang gelten. Augen und Stiche des Gegners zum Zeitpunkt des Zudrehens MUST für die Wertung festgehalten werden.

#### Scenario: Zugedreht
- **WHEN** ein Spieler zudreht
- **THEN** wird nach den folgenden Stichen nicht mehr gezogen und die Trumpfkarte liegt verdeckt auf dem Talon

#### Scenario: Nur eine Karte auf dem Trumpf
- **WHEN** der Talon nur noch 2 Karten hat (eine Karte auf der Trumpfkarte)
- **THEN** ist Zudrehen nicht erlaubt

### Requirement: Ende eines Spiels
Ein Spieler, der 66 Augen erreicht (auch durch eine Ansage), SHALL das Spiel sofort gewinnen. Erreicht niemand 66 und sind alle Karten gespielt, MUST der Gewinner des letzten Stichs das Spiel gewinnen, außer der Talon wurde zugedreht.

#### Scenario: 66 durch Stich
- **WHEN** ein Spieler mit einem Stich auf 66 oder mehr Augen kommt
- **THEN** endet das Spiel und er gewinnt es

#### Scenario: Letzter Stich
- **WHEN** alle Karten gespielt sind, niemand 66 hat und nicht zugedreht wurde
- **THEN** gewinnt der Gewinner des letzten Stichs

### Requirement: Spielpunkte
Der Gewinner eines Spiels SHALL Punkte nach dem Stand des Verlierers erhalten: 1 Punkt bei mindestens 33 Augen, 2 Punkte bei weniger als 33 Augen, 3 Punkte, wenn der Verlierer keinen Stich hat.

#### Scenario: Gegner ohne Stich
- **WHEN** ein Spieler 66 erreicht und der Gegner keinen Stich hat
- **THEN** bekommt er 3 Punkte

#### Scenario: Gegner unter 33
- **WHEN** ein Spieler 66 erreicht und der Gegner 20 Augen und einen Stich hat
- **THEN** bekommt er 2 Punkte

### Requirement: Wertung nach Zudrehen
Erreicht der Spieler, der zugedreht hat, 66 Augen, MUST er Punkte nach dem Stand des Gegners zum Zeitpunkt des Zudrehens bekommen; beim Turnierschnapsen MUST stattdessen der Stand des Gegners am Ende des Spiels zählen. Schafft er es nicht, MUST der Gegner 2 Punkte bekommen, oder 3 Punkte, wenn er beim Zudrehen noch keinen Stich hatte.

#### Scenario: Zudrehen gelungen
- **WHEN** ein Spieler zudreht, als der Gegner keinen Stich hatte, und danach 66 erreicht
- **THEN** bekommt er 3 Punkte

#### Scenario: Zudrehen misslungen
- **WHEN** ein Spieler zudreht, als der Gegner keinen Stich hatte, und nicht auf 66 kommt
- **THEN** bekommt der Gegner 3 Punkte

#### Scenario: Turnier-Wertung
- **WHEN** beim Turnierschnapsen der Gegner beim Zudrehen keinen Stich hatte, danach einen Stich mit 12 Augen macht und der Zudrehende 66 erreicht
- **THEN** bekommt der Zudrehende 2 Punkte

### Requirement: Bummerl
Ein Bummerl SHALL aus mehreren Spielen bestehen und MUST enden, sobald ein Spieler 7 Punkte hat. Der Geber MUST von Spiel zu Spiel wechseln. Verliert ein Spieler 0:7, MUST er zwei Bummerl angeschrieben bekommen (Schneider-Bummerl), außer beim Turnierschnapsen.

#### Scenario: Bummerl gewonnen
- **WHEN** ein Spieler mit einem Spiel 7 oder mehr Punkte erreicht
- **THEN** gewinnt er das Bummerl und der Gegner bekommt ein Bummerl angeschrieben

#### Scenario: Schneider-Bummerl
- **WHEN** beim weichen Schnapsen ein Spieler das Bummerl 0:7 verliert
- **THEN** bekommt er zwei Bummerl angeschrieben

### Requirement: Computergegner
Das System SHALL einen Computergegner anbieten, der nur erlaubte Züge macht und dabei nur Wissen nutzt, das ein Spieler am Tisch hätte.

#### Scenario: Regelkonforme Partie
- **WHEN** der Computer eine ganze Partie spielt
- **THEN** ist jeder seiner Züge nach den Regeln erlaubt

### Requirement: Gewonnene Stiche
Jeder Spieler SHALL seine gewonnenen Stiche behalten. Beim weichen Schnapsen MUST der erste Stich jedes Spielers offen liegen, damit beide Spieler sehen, wer schon einen Stich hat, und ein Spieler SHALL seine eigenen Stiche jederzeit ansehen dürfen. Beim scharfen Schnapsen MUST jeder Stich verdeckt liegen und darf nicht mehr angesehen werden, auch der letzte nicht.

#### Scenario: Erster Stich offen
- **WHEN** ein Spieler seinen ersten Stich gewinnt
- **THEN** sehen beide Spieler die zwei Karten dieses Stichs

#### Scenario: Eigene Stiche ansehen
- **WHEN** ein Spieler drei Stiche gewonnen hat und sie ansehen will
- **THEN** sieht er alle sechs Karten, nach Stichen geordnet

#### Scenario: Scharf verdeckt
- **WHEN** beim scharfen Schnapsen ein Spieler Stiche gewonnen hat
- **THEN** sieht kein Spieler die Karten dieser Stiche

### Requirement: Regelvarianten
Jeder Tisch SHALL nach einer Regelvariante aus sieben Schaltern spielen: Stiche ansehen, Austauschen mit nur einer Karte auf dem Trumpf, Austauschen vor dem ersten Stich, Ansagen vor dem ersten eigenen Stich, König oder Ober nach dem Ansagen, Wertung beim Zudrehen, Schneider-Bummerl. Das System MUST die Vorlagen Weich, Scharf und Turnier anbieten.

#### Scenario: Standard
- **WHEN** ein Tisch ohne Angabe von Regeln eröffnet wird
- **THEN** wird weich gespielt und alle sieben Schalter sind eingeschaltet

#### Scenario: Scharf
- **WHEN** die Vorlage Scharf gewählt wird
- **THEN** sind die ersten fünf Schalter aus, Wertung beim Zudrehen und Schneider-Bummerl an

#### Scenario: Turnier
- **WHEN** die Vorlage Turnier gewählt wird
- **THEN** sind alle sieben Schalter aus

#### Scenario: Eigene Mischung
- **WHEN** jemand die Vorlage Scharf wählt und das Ansehen der Stiche einschaltet
- **THEN** heißen die Regeln „Eigene Regeln“ und gelten genau so
