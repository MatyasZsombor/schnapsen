# Design

## Context

Siehe proposal.md (Why). Das Projekt ist ein npm-Workspace mit `server/` (Colyseus 0.18, Express, SQLite über `node:sqlite`) und `client/` (Vite, reines HTML und TypeScript ohne Framework). Der Client importiert nur Typen und die reinen Kartenregeln vom Server.

## Goals / Non-Goals

**Goals:**
- Der Server ist die einzige Wahrheit: Mischen, Geben, Regelprüfung und Wertung passieren nur dort.
- Kein Spieler sieht die Karten oder Augen des Gegners.
- Ein einzelner Container genügt für den Betrieb (Spielserver, API und statische Dateien).

**Non-Goals:**
- Turniere, Chat, Zuschauer und Schnapsen zu dritt oder zu viert
- Passwort zurücksetzen per E-Mail (Konten haben keine E-Mail-Adresse)
- Mehrere Server-Prozesse oder Lastverteilung

## Decisions

- **Regel-Engine als reines Modul** (`server/src/game/engine.ts`): ohne Ein- und Ausgabe, damit Raum, Computergegner und Tests dieselben Regeln nutzen. Alternative: Logik direkt im Raum; verworfen, weil schwer zu testen.
- **Sichtbarkeit über Colyseus StateView**: Handkarten und Augen sind mit `.view()` markiert und nur dem Besitzer sichtbar. Alternative: getrennte Nachrichten pro Spieler; verworfen, weil die Zustandssynchronisation dann doppelt gebaut würde.
- **SQLite über `node:sqlite`**: keine native Abhängigkeit, eine Datei, für ein Wirtshaus-Angebot ausreichend. Alternative: PostgreSQL; unnötig für den Anfang.
- **Sitzungen als Bearer-Token**: nur ein SHA-256-Hash wird gespeichert; Passwörter mit scrypt. Token statt Cookie, weil auch die WebSocket-Verbindung von Colyseus damit angemeldet wird.
- **Zahlungen über Stripe Checkout und Webhooks** ohne SDK (direkte HTTP-Aufrufe, Signaturprüfung selbst). Ohne Stripe-Schlüssel schaltet die Entwicklung einen Testmodus frei; in Produktion sind Zahlungen dann aus.
- **Werbung ist Wirtshaus-Branding**: Werbung besteht aus Kartenrückseite, Tischhintergrund, Werbespruch und Link eines Wirtshauses mit aktivem Werbepaket. Pro-Spieler sehen sie nicht.
- **Kartenbilder als selbst gezeichnetes SVG**: keine fremden Bildrechte, scharf in jeder Größe.

## Risks / Trade-offs

- [Ein Prozess hält alle Tische im Speicher; ein Neustart beendet laufende Spiele] → Neustarts außerhalb der Stoßzeiten; Ergebnisse werden erst am Ende eines Bummerls gespeichert.
- [Hochgeladene Bilder könnten Schadcode enthalten] → Nur PNG, JPEG und WebP nach Prüfung der Dateisignatur, höchstens 2 MB, Auslieferung mit `X-Content-Type-Options: nosniff`.
- [Pro-Filter läuft im Client] → Unkritisch: Wer ihn umgeht, sieht nur weniger Werbung.
- [Regelvarianten unterscheiden sich regional] → Die gewählten Varianten sind in der Spezifikation `spielregeln` festgehalten.

## Migration Plan

Erstinstallation: Container bauen, Datenverzeichnis als Volume einhängen, Umgebungsvariablen aus `.env.example` setzen. Rückweg: vorheriges Image mit demselben Volume starten.
