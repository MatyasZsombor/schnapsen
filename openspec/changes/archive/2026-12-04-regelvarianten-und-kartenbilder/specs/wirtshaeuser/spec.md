## MODIFIED Requirements

### Requirement: Nur der Besitzer verwaltet
Angaben, Werbespruch, Link, Bilder und Hausregeln eines Wirtshauses MUST nur sein Besitzer ändern dürfen.

#### Scenario: Fremder Benutzer
- **WHEN** ein anderer Benutzer versucht, ein Wirtshaus zu ändern
- **THEN** wird die Änderung abgelehnt

## ADDED Requirements

### Requirement: Hausregeln
Jedes Wirtshaus SHALL Hausregeln haben: eine Regelvariante (Vorlage oder eigene Regeln) und ein Kartenblatt. Ohne Angabe MUST weich mit doppeldeutschen Karten gelten. Der Besitzer MUST die Hausregeln in der Verwaltung ändern können; die Wirtshaus-Seite MUST sie anzeigen. Neue Tische des Wirtshauses MUST die zu diesem Zeitpunkt gültigen Hausregeln verwenden.

#### Scenario: Hausregeln ändern
- **WHEN** der Wirt Turnier und einfachdeutsche Karten speichert
- **THEN** zeigt die Wirtshaus-Seite „Turnier, Einfachdeutsche Karten“ und neue Tische spielen so

#### Scenario: Neues Wirtshaus
- **WHEN** ein Wirtshaus eingetragen wird
- **THEN** gelten weiche Regeln mit doppeldeutschen Karten
