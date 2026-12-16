# kinderkompass

Statische Seite ohne Build-Schritt.

- `index.html`: Startseite (`css/home.css`, `js/home.js`, Schriften in `fonts/`)
- `anfrage.html`: fünfstufiges Anfrageformular für Schul- oder Kitabegleitung (Klickprototyp, versendet keine Daten)
- `css/anfrage.css`, `js/anfrage.js`: Gestaltung und Ablauf

Lokal ansehen: `python3 -m http.server`, dann `http://localhost:8000/anfrage.html` öffnen.

Hinweise:

- Die Bilder der Startseite werden direkt von kinderkompass24.de geladen. Vor einem Umzug der Domain müssen sie ins Repo kopiert werden.
- Das fünfstufige Formular steht auch auf der Startseite (`css/home-form.css`, gemeinsames Skript `js/anfrage.js`). Es ist ein Prototyp und versendet keine Daten. Textänderungen in beiden HTML-Dateien vornehmen.
- Unterseiten (FAQ, Jobs, Impressum usw.) verlinken auf die bestehende Website.
- Icons: Tabler Icons (MIT). Schriften: Amaranth und Prompt (OFL).
