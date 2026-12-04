# benutzerkonten Specification

## Purpose

Einfache Benutzerkonten mit Benutzername und Passwort, damit Spieler sich anmelden, an Tischen spielen und in Ranglisten erscheinen können.

## Requirements

### Requirement: Registrierung
Das System SHALL Konten mit Benutzername, E-Mail-Adresse und Passwort anlegen. Der Benutzername MUST 3 bis 20 Zeichen aus Buchstaben, Ziffern, Unterstrich, Punkt und Bindestrich haben und ohne Beachtung der Groß- und Kleinschreibung eindeutig sein. Die E-Mail-Adresse MUST gültig und eindeutig sein. Das Passwort MUST mindestens 8 Zeichen haben.

#### Scenario: Erfolgreiche Registrierung
- **WHEN** jemand einen freien Benutzernamen, eine E-Mail-Adresse und ein Passwort mit 8 Zeichen angibt
- **THEN** wird das Konto angelegt und er ist angemeldet

#### Scenario: Name vergeben
- **WHEN** jemand „hansi“ registriert und „Hansi“ schon existiert
- **THEN** wird die Registrierung mit dem Hinweis abgelehnt, dass der Name vergeben ist

#### Scenario: E-Mail vergeben
- **WHEN** jemand eine E-Mail-Adresse angibt, die schon zu einem Konto gehört
- **THEN** wird die Registrierung abgelehnt

### Requirement: Anmeldung
Das System SHALL mit Benutzername oder E-Mail-Adresse und Passwort anmelden und dabei eine Sitzung von 60 Tagen erstellen. Bei falschen Angaben MUST es nicht verraten, ob das Konto existiert.

#### Scenario: Falsches Passwort
- **WHEN** jemand ein falsches Passwort eingibt
- **THEN** erscheint „Benutzername, E-Mail oder Passwort stimmt nicht“

#### Scenario: Mit E-Mail anmelden
- **WHEN** jemand statt des Benutzernamens seine E-Mail-Adresse eingibt
- **THEN** wird er angemeldet

### Requirement: Abmelden
Beim Abmelden MUST die Sitzung ungültig werden.

#### Scenario: Nach dem Abmelden
- **WHEN** ein Spieler sich abmeldet
- **THEN** wird sein bisheriger Sitzungsschlüssel abgelehnt

### Requirement: Schutz der Zugangsdaten
Passwörter MUST nur als gesalzener scrypt-Hash gespeichert werden und Sitzungsschlüssel nur als Hash. Anmelde- und Registrierungsversuche MUST auf 20 pro 15 Minuten und IP-Adresse begrenzt sein.

#### Scenario: Zu viele Versuche
- **WHEN** von einer IP-Adresse mehr als 20 Anmeldeversuche in 15 Minuten kommen
- **THEN** werden weitere Versuche vorerst abgelehnt

### Requirement: Bilanz und Rangliste
Jedes Konto SHALL seine Siege und Niederlagen im Online-Spiel zeigen. Die allgemeine Rangliste MUST nur Online-Spiele zählen und die 20 Spieler mit den meisten Siegen zeigen, bei Gleichstand weniger Niederlagen zuerst. Sie MUST angeben, dass online nach den weichen Regeln gespielt wird.

#### Scenario: Rangliste
- **WHEN** jemand die Rangliste öffnet
- **THEN** sieht er Platz, Spieler, Siege und Niederlagen der besten 20 und den Hinweis auf die Online-Regeln

#### Scenario: Wirtshaus-Spiel
- **WHEN** ein Spieler ein Bummerl in einem Wirtshaus gewinnt
- **THEN** ändert sich seine Zahl in der allgemeinen Rangliste nicht

### Requirement: Passwort zurücksetzen
Das System SHALL auf Anfrage einen einmaligen Link an die E-Mail-Adresse des Kontos schicken, der eine Stunde gilt. Die Antwort MUST gleich sein, ob es die Adresse gibt oder nicht. Nach dem Setzen eines neuen Passworts MUST der Link ungültig und jede bisherige Sitzung beendet sein. Anfragen MUST auf 5 pro 15 Minuten und IP-Adresse begrenzt sein.

#### Scenario: Neues Passwort
- **WHEN** ein Spieler den Link öffnet und ein neues Passwort wählt
- **THEN** gilt das neue Passwort, er ist angemeldet und auf anderen Geräten abgemeldet

#### Scenario: Link schon benutzt oder abgelaufen
- **WHEN** jemand einen benutzten oder über eine Stunde alten Link öffnet
- **THEN** wird kein Passwort geändert und er wird gebeten, einen neuen Link anzufordern

#### Scenario: Unbekannte Adresse
- **WHEN** jemand eine Adresse angibt, zu der es kein Konto gibt
- **THEN** sieht er dieselbe Bestätigung, und es wird keine E-Mail verschickt

### Requirement: Kontodaten ändern
Ein angemeldeter Spieler SHALL seine E-Mail-Adresse und sein Passwort ändern können. Jede Änderung MUST das aktuelle Passwort verlangen. Nach einer Passwortänderung MUST er auf anderen Geräten abgemeldet sein.

#### Scenario: Falsches aktuelles Passwort
- **WHEN** ein Spieler beim Ändern ein falsches aktuelles Passwort angibt
- **THEN** wird nichts geändert

### Requirement: E-Mail-Versand
Das System SHALL E-Mails über SMTP verschicken, wenn `SMTP_URL` gesetzt ist. Ohne SMTP MUST es in der Entwicklung und mit `MAIL_DEMO=1` die E-Mail ins Server-Log schreiben und das in der Oberfläche anzeigen; sonst MUST das Zurücksetzen abgeschaltet sein.

#### Scenario: Testmodus
- **WHEN** kein SMTP eingerichtet ist und der Server in der Entwicklung läuft
- **THEN** steht der Link im Server-Log und die Seite weist darauf hin

### Requirement: Kontoarten
Das System SHALL zwei Kontoarten unterscheiden: Spielerkonten aus der normalen Registrierung und Wirtshaus-Konten aus der Wirtshaus-Registrierung. Wirtshaus-Konten MUST nur Wirtshäuser verwalten: Sie MUST an keinem Tisch Platz nehmen können, und ihre Startseite MUST ihre Wirtshäuser statt der Spielarten zeigen. Spielerkonten MUST kein Wirtshaus besitzen können.

#### Scenario: Wirt will spielen
- **WHEN** ein Wirtshaus-Konto einen Tisch eröffnen oder an einen Tisch gehen will
- **THEN** wird das abgelehnt

#### Scenario: Spieler will ein Wirtshaus eintragen
- **WHEN** ein angemeldeter Spieler die Wirtshaus-Registrierung öffnet
- **THEN** wird er gebeten, sich abzumelden und ein eigenes Wirtshaus-Konto anzulegen
