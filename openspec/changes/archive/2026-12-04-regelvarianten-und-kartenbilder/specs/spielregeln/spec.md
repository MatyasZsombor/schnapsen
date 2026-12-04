## MODIFIED Requirements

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

## ADDED Requirements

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
