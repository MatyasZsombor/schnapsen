## MODIFIED Requirements

### Requirement: Spielregeln
Die Oberfläche SHALL eine Seite mit den Spielregeln auf Deutsch und Englisch anbieten. Sie MUST die Regelvarianten in einer Tabelle vergleichen, die drei Kartenblätter zeigen und angeben, welche Regeln gelten: im Hauptbereich je Tischart, im Wirtshaus-Bereich die Hausregeln.

#### Scenario: Regeln lesen
- **WHEN** jemand „Regeln“ öffnet
- **THEN** sieht er Karten, Augen, Ablauf, Ansagen, Zudrehen und Wertung erklärt

#### Scenario: Varianten vergleichen
- **WHEN** jemand die Regelseite öffnet
- **THEN** sieht er für Weich, Scharf und Turnier, welche Einzelregel gilt

#### Scenario: Im Wirtshaus
- **WHEN** jemand im Bereich eines Wirtshauses die Hausregeln öffnet
- **THEN** sieht er oben die Regeln und das Kartenblatt dieses Wirtshauses
