## MODIFIED Requirements

### Requirement: Wirtshaus eintragen
Das System SHALL eine eigene Registrierung für Wirtshäuser anbieten, getrennt von der Anmeldung für Spieler. Ohne Anmeldung MUST sie Wirtshaus und Konto in einem Schritt anlegen, mit Anmeldung nur das Wirtshaus. Das Konto MUST auch zum Spielen taugen. Jeder Benutzer MUST höchstens 5 Wirtshäuser besitzen. Die Adresse der Seite MUST aus dem Namen gebildet werden, mit ä, ö, ü und ß als ae, oe, ue und ss.

#### Scenario: Neues Wirtshaus
- **WHEN** ein Benutzer „Gasthaus Zur Größe“ einträgt
- **THEN** ist die Seite unter /v/gasthaus-zur-groesse erreichbar und er kann sie verwalten

#### Scenario: Wirt ohne Konto
- **WHEN** jemand ohne Konto ein Wirtshaus mit Benutzername, E-Mail und Passwort registriert
- **THEN** sind Konto und Wirtshaus angelegt und er ist angemeldet

#### Scenario: Fehler im Konto
- **WHEN** bei der Wirtshaus-Registrierung die E-Mail-Adresse ungültig ist
- **THEN** wird weder Konto noch Wirtshaus angelegt

### Requirement: Stammtisch-Rangliste
Die Wirtshaus-Seite SHALL die 10 Spieler mit den meisten an diesem Wirtshaus gewonnenen Bummerl zeigen und angeben, dass nach den Hausregeln gespielt wird.

#### Scenario: Sieg im Wirtshaus
- **WHEN** ein Spieler an einem Tisch des Wirtshauses ein Bummerl gewinnt
- **THEN** zählt der Sieg in der Stammtisch-Rangliste dieses Wirtshauses

## ADDED Requirements

### Requirement: Eigener Wirtshaus-Bereich
Wer über den Link oder QR-Code eines Wirtshauses kommt, SHALL in dessen eigenem Bereich sein: Der Kopf zeigt den Namen des Wirtshauses, das Menü nur dessen Tische, Hausregeln und das Konto. Der Bereich MUST nur Tische des Wirtshauses anbieten, offen oder privat; Online-Spiel, Computergegner und die allgemeine Rangliste MUST dort fehlen. Nach einem Spiel MUST der Spieler in den Bereich des Wirtshauses zurückkommen.

#### Scenario: Über den QR-Code
- **WHEN** ein Gast den QR-Code eines Wirtshauses öffnet
- **THEN** kann er nur an Tischen dieses Wirtshauses spielen

#### Scenario: Nach dem Spiel
- **WHEN** ein Gast einen Wirtshaus-Tisch verlässt
- **THEN** ist er wieder auf der Seite des Wirtshauses
