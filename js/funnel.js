(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const form = $('funnel');
  const stages = [...form.querySelectorAll('.kf-stage')];
  const steps = [...document.querySelectorAll('.kf-s')];
  const track = [...document.querySelectorAll('.kf-track i')];
  const picked = (name) => form.querySelector(`input[name="${name}"]:checked`);
  const fieldsOf = (stage) => [...stage.querySelectorAll('input,select,textarea')].filter((el) => !el.closest('[hidden]:not(.kf-stage)'));
  let current = 0;

  function go(index) {
    const finished = index === stages.length;
    current = index;
    stages.forEach((stage, i) => { stage.hidden = i !== index; });
    form.hidden = finished;
    $('kf-done').hidden = !finished;
    steps.forEach((step, i) => {
      step.classList.toggle('cur', i === index);
      step.classList.toggle('done', i < index);
      if (i === index) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    track.forEach((bar, i) => bar.classList.toggle('on', i <= index));
    const count = finished ? 'Gesendet' : `${index + 1} von ${stages.length}`;
    $('kf-count').textContent = count;
    $('kf-label').textContent = count;
    $('kf-back').hidden = index === 0;
    $('kf-action').textContent = index === stages.length - 1 ? 'Anfrage senden' : 'Weiter';
    if ($('anfrage').getBoundingClientRect().top < 0) $('anfrage').scrollIntoView({ block: 'start' });
    (finished ? $('kf-done-h') : stages[index].querySelector('.kf-h')).focus({ preventScroll: true });
  }

  // Abhängige Felder
  function updateBranches() {
    const open = $('facility-open').checked;
    $('facility-known').hidden = open;
    $('facility-extra').hidden = open;
    $('facility-open-hint').hidden = !open;
    form.querySelectorAll('[data-open-facility]').forEach((el) => { el.hidden = !open; });
    // Steht die Einrichtung noch nicht fest, sind diese Felder wirklich freiwillig
    form.querySelectorAll('[data-known-facility]').forEach((el) => {
      el.required = !open;
      if (open) clearError(el);
    });
    $('date-field').hidden = $('start').value !== 'datum';
    $('award').hidden = picked('funding')?.value !== 'bewilligt';
  }

  function updateContact() {
    const choice = picked('primary-contact');
    $('contacts').hidden = !choice;
    const isPerson = choice?.value === 'person';
    const main = $(isPerson ? 'person-contact' : 'guardian-contact');
    const other = $(isPerson ? 'guardian-contact' : 'person-contact');
    $('main-contact').append(main);
    $('alternate-contact').append(other);
    main.querySelectorAll('[data-primary-field]').forEach((el) => { el.required = true; });
    other.querySelectorAll('[data-primary-field]').forEach((el) => { el.required = false; clearError(el); });
    $('alternate-label').textContent = isPerson ? 'Erziehungsberechtigte Person ergänzen' : 'Kontaktdaten der betreuten Person ergänzen';
  }

  // Prüfung
  const errorId = (el) => `error-${el.type === 'radio' ? el.name : el.id}`;

  function message(el) {
    if (el.validity.valueMissing) {
      if (el.id === 'privacy-read') return 'Bitte bestätigen Sie die Datenschutzhinweise.';
      return el.type === 'radio' || el.tagName === 'SELECT' ? 'Bitte treffen Sie eine Auswahl.' : 'Bitte füllen Sie dieses Feld aus.';
    }
    if (el.id.endsWith('-zip')) return 'Geben Sie eine fünfstellige Postleitzahl ein.';
    if (el.id === 'scope') return 'Geben Sie die Stunden pro Woche als Zahl ein, z. B. 20.';
    if (el.validity.typeMismatch) return 'Geben Sie eine gültige E-Mail-Adresse ein.';
    return 'Bitte prüfen Sie diese Angabe.';
  }

  function clearError(el) {
    const note = $(errorId(el));
    if (!note) return;
    note.remove();
    el.closest('.kf-field').classList.remove('has-error');
    form.querySelectorAll(`[name="${el.name}"]`).forEach((input) => {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    });
  }

  function showError(el) {
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', errorId(el));
    if ($(errorId(el))) return;
    const note = document.createElement('p');
    note.className = 'field-error';
    note.id = errorId(el);
    note.textContent = message(el);
    el.closest('.kf-field').classList.add('has-error');
    el.closest('.kf-field').append(note);
  }

  function validate() {
    const fields = fieldsOf(stages[current]);
    fields.forEach(clearError);
    const invalid = fields.filter((el) => !el.checkValidity());
    invalid.forEach(showError);
    if (!invalid.length) return true;
    for (let d = invalid[0].closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    invalid[0].focus({ preventScroll: true });
    invalid[0].closest('.kf-field').scrollIntoView({ block: 'center' });
    return false;
  }

  // Bestätigungs-E-Mail: Vorlage email/bestaetigung.html mit den Angaben füllen
  const value = (id) => $(id).value.trim();
  const chosen = (id) => (value(id) ? $(id).selectedOptions[0].textContent : '');
  const cardText = (input) => input?.closest('label').querySelector('.kf-card-t').textContent.replace(/\u00ad/g, '') || '';
  const escapeHtml = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const germanDate = (iso) => iso.split('-').reverse().join('.');

  function mailData() {
    const isPerson = picked('primary-contact').value === 'person';
    const name = isPerson ? `${value('person-first')} ${value('person-last')}` : `${value('guardian-first')} ${value('guardian-last')}`;
    const place = `${value('facility-zip')} ${value('facility-city')}`.trim();
    const facility = $('facility-open').checked
      ? ['Steht noch nicht fest', chosen('facility-type'), place].filter(Boolean).join(', ')
      : `${value('facility-name')} (${chosen('facility-type')}), ${place}`;
    const rows = [
      ['Begleitung für', `${value('person-first')} ${value('person-last')}`],
      ['Einrichtung', facility],
      ['Unterstützung bei', [...form.querySelectorAll('input[name="need"]:checked')].map(cardText).join(', ')],
      ['Stunden pro Woche', value('scope').replace('.', ',')],
      ['Startpunkt', value('start') === 'datum' ? germanDate(value('desired-date')) : chosen('start')],
      ['Antragsstatus', cardText(picked('funding'))],
      ['Telefon', value(isPerson ? 'person-mobile' : 'guardian-mobile')],
      ['E-Mail', value(isPerson ? 'person-email' : 'guardian-email')],
    ].filter((row) => row[1]);
    return { name, rows };
  }

  async function showMail() {
    const url = new URL('email/bestaetigung.html', document.baseURI);
    const response = await fetch(url);
    if (!response.ok) throw new Error(response.status);
    const { name, rows } = mailData();
    const now = new Date();
    const template = await response.text();
    const rowHtml = template.match(/<!--ZEILE-->([\s\S]*?)<!--\/ZEILE-->/)[1];
    const values = {
      NAME: name,
      DATUM: now.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      UHRZEIT: now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
    };
    const fill = (html, data) => html.replace(/\{\{(\w+)\}\}/g, (all, key) => (key in data ? escapeHtml(data[key]) : all));
    const list = rows.map(([FELD, WERT]) => fill(rowHtml, { FELD, WERT })).join('');
    $('mail-frame').srcdoc = fill(template.replace(/<!--ZEILE-->[\s\S]*<!--\/ZEILE-->/, () => '{{LISTE}}'), values)
      .replace('{{LISTE}}', () => list)
      .replace('<head>', `<head><base href="${url}" target="_blank">`);
    $('mail-title').textContent = `Vielen Dank für Ihre Anfrage, ${name}`;
    $('mail-dialog').showModal();
  }

  // Ereignisse
  form.addEventListener('input', (event) => clearError(event.target));
  form.addEventListener('change', (event) => {
    updateBranches();
    if (event.target.name === 'primary-contact') updateContact();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    // Prototyp: Es werden keine Daten versendet.
    if (current >= stages.length || !validate()) return;
    if (current === stages.length - 1) {
      // Frühere Schritte können nachträglich geändert worden sein
      const broken = stages.findIndex((stage) => fieldsOf(stage).some((el) => !el.checkValidity()));
      if (broken !== -1) { go(broken); validate(); return; }
      $('kf-channel').textContent = picked('reach')?.value === 'email'
        ? 'Wir melden uns umgehend per E-Mail bei Ihnen zurück.'
        : 'Wir melden uns umgehend telefonisch bei Ihnen zurück.';
    }
    go(current + 1);
    if (current === stages.length) showMail().catch(() => { $('kf-mail').hidden = true; });
  });
  $('kf-back').addEventListener('click', () => go(current - 1));
  $('kf-mail').addEventListener('click', () => $('mail-dialog').showModal());
  $('open-privacy').addEventListener('click', () => $('privacy-dialog').showModal());
  $('kf-again').addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('details').forEach((d) => { d.open = false; });
    updateBranches();
    updateContact();
    $('kf-mail').hidden = false;
    go(0);
  });
})();
