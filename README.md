# kinderkompass

Statische Seite ohne Build-Schritt.

- `index.html`: Startseite (`css/home.css`, `js/home.js`, Schriften in `fonts/`)
- `anfrage.html`: fünfstufiges Anfrageformular für Schul- oder Kitabegleitung (Klickprototyp, versendet keine Daten)
- `css/anfrage.css`, `js/anfrage.js`: Gestaltung und Ablauf

Lokal ansehen: `python3 -m http.server`, dann `http://localhost:8000/anfrage.html` öffnen.

Hinweise:

- Die Bilder der Startseite werden direkt von kinderkompass24.de geladen. Vor einem Umzug der Domain müssen sie ins Repo kopiert werden.
- Das Anfrageformular auf der Startseite (`#anfrage`) hat fünf Schritte (`css/funnel.css`, `js/funnel.js`). Farben stehen als Variablen oben in `css/funnel.css`. Es ist ein Prototyp und versendet keine Daten.
- `email/bestaetigung.html` ist die Vorlage der Bestätigungs-E-Mail mit Platzhaltern wie `{{NAME}}`. Für den echten Versand braucht das Logo eine vollständige URL.
- `anfrage.html` ist die ältere Fassung des Formulars und nicht mehr verlinkt.
- Unterseiten (FAQ, Jobs, Impressum usw.) verlinken auf die bestehende Website.
- Icons: Tabler Icons (MIT). Schriften: Amaranth und Prompt (OFL).
