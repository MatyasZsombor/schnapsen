## MODIFIED Requirements

### Requirement: Werbung bei Online-Tischen und in der Lobby
Online-Tische und die Lobby SHALL die Werbung eines zufällig gewählten Partner-Wirtshauses zeigen, das Bilder oder einen Werbespruch hinterlegt hat. Werbung MUST als „Werbung“ gekennzeichnet sein, Links MUST in einem neuen Fenster öffnen, und sie MUST nicht in den Bereich des Wirtshauses führen.

#### Scenario: Online-Tisch
- **WHEN** ein Spieler ohne Pro einen Online-Tisch eröffnet und es Partner gibt
- **THEN** zeigt der Tisch die Werbung eines Partners

### Requirement: Pro-Abo
Ein Spieler SHALL ein monatliches Pro-Abo buchen und beenden können; Wirtshaus-Konten MUST es nicht buchen können. Pro-Spieler MUST keine Werbung sehen und immer mit klassischen Karten und klassischem Tisch spielen.

#### Scenario: Pro an einem Partner-Tisch
- **WHEN** ein Pro-Spieler an einem Tisch eines Partner-Wirtshauses spielt
- **THEN** sieht er die klassische Kartenrückseite, den grünen Tisch und keine Werbezeile
