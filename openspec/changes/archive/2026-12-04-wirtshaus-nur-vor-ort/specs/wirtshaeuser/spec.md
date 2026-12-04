## MODIFIED Requirements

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

### Requirement: Wirtshaus-Seite
Jedes Wirtshaus SHALL eine Seite mit Name, Adresse, Beschreibung und Stammtisch-Rangliste haben, die nur der Besitzer und Gäste mit gültigem Check-in sehen. Angemeldete Spieler mit Check-in MUST dort an einen offenen Tisch gehen, einen neuen Tisch eröffnen oder einen privaten Tisch eröffnen können.

#### Scenario: Offener Tisch
- **WHEN** an einem Wirtshaus-Tisch ein Spieler wartet
- **THEN** sehen Besucher der Wirtshaus-Seite den Tisch mit seinem Namen und können beitreten

#### Scenario: Ohne Check-in
- **WHEN** jemand die Adresse eines Wirtshauses ohne Check-in öffnet
- **THEN** sieht er nur den Hinweis, den QR-Code im Lokal zu scannen

### Requirement: QR-Code
Die Verwaltung SHALL einen QR-Code mit einem geheimen Schlüssel des Wirtshauses zeigen und eine Druckansicht mit Name, QR-Code und kurzer Anleitung anbieten. Der Wirt MUST einen neuen Schlüssel erzeugen können; danach MUST der alte Code nicht mehr gelten und alle bisherigen Check-ins MUST enden.

#### Scenario: Drucken
- **WHEN** der Wirt auf Drucken klickt
- **THEN** druckt der Browser nur die Seite mit Wirtshaus-Name, QR-Code und Anleitung

#### Scenario: Neuer Code
- **WHEN** der Wirt einen neuen QR-Code erzeugt
- **THEN** führt der alte Code nicht mehr ins Wirtshaus und Gäste müssen neu scannen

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

## REMOVED Requirements

### Requirement: Wirtshaus-Liste
**Reason**: Man soll nicht von zu Hause in ein Wirtshaus wechseln können.
**Migration**: Gäste kommen über den QR-Code im Lokal ins Wirtshaus.
