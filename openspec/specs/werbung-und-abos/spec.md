# werbung-und-abos Specification

## Purpose

Finanzierung der Plattform: Wirtshäuser buchen ein Werbepaket für eigene Kartenrückseiten, Tischhintergründe und Werbung; Spieler buchen Pro, um keine Werbung zu sehen.

## Requirements

### Requirement: Werbepaket
Der Besitzer eines Wirtshauses SHALL ein monatliches Werbepaket buchen und beenden können. Mit aktivem Werbepaket MUST das Wirtshaus als Partner gelten.

#### Scenario: Buchen
- **WHEN** der Besitzer das Werbepaket bucht und die Zahlung abgeschlossen ist
- **THEN** ist das Werbepaket aktiv und das Wirtshaus erscheint als Partner

### Requirement: Eigene Bilder
Der Besitzer SHALL eine Kartenrückseite und einen Tischhintergrund hochladen und entfernen können. Erlaubt MUST nur PNG, JPEG und WebP bis 2 MB sein; der Dateiinhalt MUST zum Dateityp passen. Ohne aktives Werbepaket MUST nur der Besitzer die Bilder sehen, als Vorschau.

#### Scenario: Falsche Datei
- **WHEN** jemand eine Datei als PNG hochlädt, die kein PNG ist
- **THEN** wird sie abgelehnt

#### Scenario: Vorschau ohne Paket
- **WHEN** ein Wirtshaus ohne aktives Werbepaket Bilder hochgeladen hat
- **THEN** sieht nur der Besitzer sie; Gäste sehen das klassische Design

### Requirement: Werbung an Wirtshaus-Tischen
An Tischen eines Wirtshauses mit aktivem Werbepaket SHALL das Spiel dessen Kartenrückseite, Tischhintergrund, Namen, Werbespruch und Link zeigen.

#### Scenario: Gebrandeter Tisch
- **WHEN** ein Spieler ohne Pro an einem Tisch eines Partner-Wirtshauses spielt
- **THEN** sieht er dessen Kartenrückseite, Hintergrund und Werbezeile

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

### Requirement: Zahlungen
Zahlungen SHALL über Stripe als Monatsabo laufen. Ein Abo MUST erst durch eine signierte Stripe-Benachrichtigung aktiv werden; Benachrichtigungen ohne gültige Signatur oder älter als 5 Minuten MUST abgelehnt werden. Endet oder pausiert ein Abo bei Stripe, MUST der Plan deaktiviert werden.

#### Scenario: Gefälschte Benachrichtigung
- **WHEN** eine Zahlungsbenachrichtigung ohne gültige Signatur eintrifft
- **THEN** wird sie abgelehnt und kein Plan ändert sich

#### Scenario: Abo gekündigt
- **WHEN** Stripe meldet, dass ein Abo beendet ist
- **THEN** ist der zugehörige Plan nicht mehr aktiv

### Requirement: Testmodus und fehlende Zahlungen
Ohne Stripe-Zugangsdaten SHALL das System in der Entwicklung einen deutlich gekennzeichneten Testmodus anbieten, der Pläne ohne Zahlung aktiviert. In Produktion MUST das Buchen ohne Stripe-Zugangsdaten gesperrt sein, außer der Testmodus wurde ausdrücklich erlaubt.

#### Scenario: Produktion ohne Stripe
- **WHEN** in Produktion keine Stripe-Zugangsdaten gesetzt sind
- **THEN** sind die Buchungsknöpfe gesperrt mit dem Hinweis, dass Zahlungen nicht verfügbar sind
