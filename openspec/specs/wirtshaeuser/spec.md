# wirtshaeuser Specification

## Purpose

Wirtshäuser können sich eintragen und werden zu Gastgebern: Sie bekommen eine eigene Seite mit Tischen, einer Stammtisch-Rangliste und einem QR-Code zum Aufstellen.

## Requirements

### Requirement: Wirtshaus eintragen
Ein angemeldeter Benutzer SHALL ein Wirtshaus mit Name, Ort, Adresse und Beschreibung eintragen können und MUST dann dessen Besitzer sein. Jeder Benutzer MUST höchstens 5 Wirtshäuser besitzen. Die Adresse der Seite MUST aus dem Namen gebildet werden, mit ä, ö, ü und ß als ae, oe, ue und ss.

#### Scenario: Neues Wirtshaus
- **WHEN** ein Benutzer „Gasthaus Zur Größe“ einträgt
- **THEN** ist die Seite unter /v/gasthaus-zur-groesse erreichbar und er kann sie verwalten

### Requirement: Nur der Besitzer verwaltet
Angaben, Werbespruch, Link, Bilder und Hausregeln eines Wirtshauses MUST nur sein Besitzer ändern dürfen.

#### Scenario: Fremder Benutzer
- **WHEN** ein anderer Benutzer versucht, ein Wirtshaus zu ändern
- **THEN** wird die Änderung abgelehnt

### Requirement: Wirtshaus-Seite
Jedes Wirtshaus SHALL eine öffentliche Seite mit Name, Adresse, Beschreibung und Stammtisch-Rangliste haben. Angemeldete Besucher MUST dort an einen offenen Tisch gehen, einen neuen Tisch eröffnen oder einen privaten Tisch eröffnen können.

#### Scenario: Offener Tisch
- **WHEN** an einem Wirtshaus-Tisch ein Spieler wartet
- **THEN** sehen Besucher der Wirtshaus-Seite den Tisch mit seinem Namen und können beitreten

### Requirement: Wirtshaus-Liste
Das System SHALL alle Wirtshäuser durchsuchbar nach Name und Ort auflisten. Partner mit aktivem Werbepaket MUST zuerst und gekennzeichnet erscheinen.

#### Scenario: Suche nach Ort
- **WHEN** jemand „Wien“ sucht
- **THEN** sieht er die Wirtshäuser, deren Name oder Ort „Wien“ enthält

### Requirement: Stammtisch-Rangliste
Die Wirtshaus-Seite SHALL die 10 Spieler mit den meisten an diesem Wirtshaus gewonnenen Bummerl zeigen.

#### Scenario: Sieg im Wirtshaus
- **WHEN** ein Spieler an einem Tisch des Wirtshauses ein Bummerl gewinnt
- **THEN** zählt der Sieg in der Stammtisch-Rangliste dieses Wirtshauses

### Requirement: QR-Code
Die Verwaltung SHALL einen QR-Code zur Wirtshaus-Seite zeigen und eine Druckansicht mit Name, QR-Code und kurzer Anleitung anbieten.

#### Scenario: Drucken
- **WHEN** der Wirt auf Drucken klickt
- **THEN** druckt der Browser nur die Seite mit Wirtshaus-Name, QR-Code und Anleitung

### Requirement: Hausregeln
Jedes Wirtshaus SHALL Hausregeln haben: eine Regelvariante (Vorlage oder eigene Regeln) und ein Kartenblatt. Ohne Angabe MUST weich mit doppeldeutschen Karten gelten. Der Besitzer MUST die Hausregeln in der Verwaltung ändern können; die Wirtshaus-Seite MUST sie anzeigen. Neue Tische des Wirtshauses MUST die zu diesem Zeitpunkt gültigen Hausregeln verwenden.

#### Scenario: Hausregeln ändern
- **WHEN** der Wirt Turnier und einfachdeutsche Karten speichert
- **THEN** zeigt die Wirtshaus-Seite „Turnier, Einfachdeutsche Karten“ und neue Tische spielen so

#### Scenario: Neues Wirtshaus
- **WHEN** ein Wirtshaus eingetragen wird
- **THEN** gelten weiche Regeln mit doppeldeutschen Karten
