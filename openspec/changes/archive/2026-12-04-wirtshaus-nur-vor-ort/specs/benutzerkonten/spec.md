## ADDED Requirements

### Requirement: Kontoarten
Das System SHALL zwei Kontoarten unterscheiden: Spielerkonten aus der normalen Registrierung und Wirtshaus-Konten aus der Wirtshaus-Registrierung. Wirtshaus-Konten MUST nur Wirtshäuser verwalten: Sie MUST an keinem Tisch Platz nehmen können, und ihre Startseite MUST ihre Wirtshäuser statt der Spielarten zeigen. Spielerkonten MUST kein Wirtshaus besitzen können.

#### Scenario: Wirt will spielen
- **WHEN** ein Wirtshaus-Konto einen Tisch eröffnen oder an einen Tisch gehen will
- **THEN** wird das abgelehnt

#### Scenario: Spieler will ein Wirtshaus eintragen
- **WHEN** ein angemeldeter Spieler die Wirtshaus-Registrierung öffnet
- **THEN** wird er gebeten, sich abzumelden und ein eigenes Wirtshaus-Konto anzulegen
