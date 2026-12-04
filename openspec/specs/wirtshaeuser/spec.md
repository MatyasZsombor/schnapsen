# wirtshaeuser Specification

## Purpose

Wirtshäuser können sich eintragen und werden zu Gastgebern: Sie bekommen eine eigene Seite mit Tischen, einer Stammtisch-Rangliste und einem QR-Code zum Aufstellen.

## Requirements

### Requirement: Wirtshaus eintragen
Das System SHALL eine eigene Registrierung für Wirtshäuser anbieten, getrennt von der Anmeldung für Spieler. Ohne Anmeldung MUST sie Wirtshaus und Wirtshaus-Konto in einem Schritt anlegen; ein angemeldetes Wirtshaus-Konto MUST weitere Wirtshäuser eintragen können. Jedes Konto MUST höchstens 5 Wirtshäuser besitzen. Die Adresse der Seite MUST aus dem Namen gebildet werden, mit ä, ö, ü und ß als ae, oe, ue und ss.

#### Scenario: Neues Wirtshaus
- **WHEN** ein Benutzer „Gasthaus Zur Größe“ einträgt
- **THEN** ist die Seite unter /v/gasthaus-zur-groesse erreichbar und er kann sie verwalten

#### Scenario: Wirt ohne Konto
- **WHEN** jemand ohne Konto ein Wirtshaus mit Benutzername, E-Mail und Passwort registriert
- **THEN** sind Wirtshaus-Konto und Wirtshaus angelegt und er ist angemeldet

#### Scenario: Fehler im Konto
- **WHEN** bei der Wirtshaus-Registrierung die E-Mail-Adresse ungültig ist
- **THEN** wird weder Konto noch Wirtshaus angelegt

### Requirement: Nur der Besitzer verwaltet
Angaben, Werbespruch, Link, Bilder und Hausregeln eines Wirtshauses MUST nur sein Besitzer ändern dürfen.

#### Scenario: Fremder Benutzer
- **WHEN** ein anderer Benutzer versucht, ein Wirtshaus zu ändern
- **THEN** wird die Änderung abgelehnt

### Requirement: Wirtshaus-Seite
Jedes Wirtshaus SHALL eine Seite mit Name, Adresse, Beschreibung und Stammtisch-Rangliste haben, die nur der Besitzer und Gäste mit gültigem Check-in sehen. Angemeldete Spieler mit Check-in MUST dort an einen offenen Tisch gehen, einen neuen Tisch eröffnen oder einen privaten Tisch eröffnen können.

#### Scenario: Offener Tisch
- **WHEN** an einem Wirtshaus-Tisch ein Spieler wartet
- **THEN** sehen Besucher der Wirtshaus-Seite den Tisch mit seinem Namen und können beitreten

#### Scenario: Ohne Check-in
- **WHEN** jemand die Adresse eines Wirtshauses ohne Check-in öffnet
- **THEN** sieht er nur den Hinweis, den QR-Code im Lokal zu scannen

### Requirement: Stammtisch-Rangliste
Die Wirtshaus-Seite SHALL die 10 Spieler mit den meisten an diesem Wirtshaus gewonnenen Bummerl zeigen und angeben, dass nach den Hausregeln gespielt wird.

#### Scenario: Sieg im Wirtshaus
- **WHEN** ein Spieler an einem Tisch des Wirtshauses ein Bummerl gewinnt
- **THEN** zählt der Sieg in der Stammtisch-Rangliste dieses Wirtshauses

### Requirement: QR-Code
Die Verwaltung SHALL einen QR-Code mit einem geheimen Schlüssel des Wirtshauses zeigen und eine Druckansicht mit Name, QR-Code und kurzer Anleitung anbieten. Der Wirt MUST einen neuen Schlüssel erzeugen können; danach MUST der alte Code nicht mehr gelten und alle bisherigen Check-ins MUST enden.

#### Scenario: Drucken
- **WHEN** der Wirt auf Drucken klickt
- **THEN** druckt der Browser nur die Seite mit Wirtshaus-Name, QR-Code und Anleitung

#### Scenario: Neuer Code
- **WHEN** der Wirt einen neuen QR-Code erzeugt
- **THEN** führt der alte Code nicht mehr ins Wirtshaus und Gäste müssen neu scannen

### Requirement: Hausregeln
Jedes Wirtshaus SHALL Hausregeln haben: eine Regelvariante (Vorlage oder eigene Regeln) und ein Kartenblatt. Ohne Angabe MUST weich mit doppeldeutschen Karten gelten. Der Besitzer MUST die Hausregeln in der Verwaltung ändern können; die Wirtshaus-Seite MUST sie anzeigen. Neue Tische des Wirtshauses MUST die zu diesem Zeitpunkt gültigen Hausregeln verwenden.

#### Scenario: Hausregeln ändern
- **WHEN** der Wirt Turnier und einfachdeutsche Karten speichert
- **THEN** zeigt die Wirtshaus-Seite „Turnier, Einfachdeutsche Karten“ und neue Tische spielen so

#### Scenario: Neues Wirtshaus
- **WHEN** ein Wirtshaus eingetragen wird
- **THEN** gelten weiche Regeln mit doppeldeutschen Karten

### Requirement: Eigener Wirtshaus-Bereich
Der einzige Weg in den Bereich eines Wirtshauses SHALL der Scan seines QR-Codes sein: Er gibt einen Check-in für 8 Stunden. Der Server MUST den Check-in für die Wirtshaus-Seite, die Tischliste und jeden Tisch des Wirtshauses verlangen, auch über Einladungslinks. Der Kopf zeigt den Namen des Wirtshauses, das Menü nur Tische, Hausregeln und Konto; Online-Spiel, Computergegner und Rangliste MUST dort fehlen. Nach einem Spiel MUST der Spieler zurück ins Wirtshaus kommen.

#### Scenario: Über den QR-Code
- **WHEN** ein Gast den QR-Code eines Wirtshauses öffnet
- **THEN** kann er nur an Tischen dieses Wirtshauses spielen

#### Scenario: Nach dem Spiel
- **WHEN** ein Gast einen Wirtshaus-Tisch verlässt
- **THEN** ist er wieder auf der Seite des Wirtshauses

#### Scenario: Von zu Hause
- **WHEN** jemand ohne gültigen Check-in an einen Tisch des Wirtshauses will
- **THEN** lehnt der Server das ab
