# benutzerkonten Specification

## Purpose

Einfache Benutzerkonten mit Benutzername und Passwort, damit Spieler sich anmelden, an Tischen spielen und in Ranglisten erscheinen können.

## Requirements

### Requirement: Registrierung
Das System SHALL Konten mit Benutzername und Passwort anlegen. Der Benutzername MUST 3 bis 20 Zeichen aus Buchstaben, Ziffern, Unterstrich, Punkt und Bindestrich haben und ohne Beachtung der Groß- und Kleinschreibung eindeutig sein. Das Passwort MUST mindestens 8 Zeichen haben.

#### Scenario: Erfolgreiche Registrierung
- **WHEN** jemand einen freien Benutzernamen und ein Passwort mit 8 Zeichen angibt
- **THEN** wird das Konto angelegt und er ist angemeldet

#### Scenario: Name vergeben
- **WHEN** jemand „hansi“ registriert und „Hansi“ schon existiert
- **THEN** wird die Registrierung mit dem Hinweis abgelehnt, dass der Name vergeben ist

### Requirement: Anmeldung
Das System SHALL mit Benutzername und Passwort anmelden und dabei eine Sitzung von 60 Tagen erstellen. Bei falschen Angaben MUST es nicht verraten, ob der Benutzername existiert.

#### Scenario: Falsches Passwort
- **WHEN** jemand ein falsches Passwort eingibt
- **THEN** erscheint „Benutzername oder Passwort stimmt nicht“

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
Jedes Konto SHALL seine Siege und Niederlagen zeigen. Die allgemeine Rangliste MUST die 20 Spieler mit den meisten Siegen zeigen, bei Gleichstand weniger Niederlagen zuerst.

#### Scenario: Rangliste
- **WHEN** jemand die Rangliste öffnet
- **THEN** sieht er Platz, Spieler, Siege und Niederlagen der besten 20
