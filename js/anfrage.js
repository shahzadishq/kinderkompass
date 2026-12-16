(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const form = $('intake-form');
  const stages = [...form.querySelectorAll('.stage')];
  const track = [...document.querySelectorAll('.progress-track span')];
  let current = 0;

  function showStage(index) {
    current = index;
    stages.forEach((stage, i) => { stage.hidden = i !== index; });
    track.forEach((bar, i) => bar.classList.toggle('current', i <= index));
    $('progress-label').textContent = `${index + 1} von ${stages.length}`;
    $('go-back').hidden = index === 0;
    $('action-label').textContent = index === stages.length - 1 ? 'Anfrage senden' : 'Weiter';
    $('anfrage').scrollIntoView({ block: 'nearest' });
    stages[index].querySelector('h2').focus();
  }

  // --- Abhängige Felder ---
  function updateFacility() {
    const open = $('facility-open').checked;
    $('facility-known').hidden = open;
    $('facility-extra').hidden = open;
    $('facility-open-hint').hidden = !open;
    form.querySelectorAll('[data-open-facility]').forEach((el) => { el.hidden = !open; });
    form.querySelectorAll('[data-known-facility]').forEach((el) => { el.required = !open; clearError(el); });
  }

  function updateContact() {
    const choice = form.querySelector('input[name="primary-contact"]:checked');
    $('contacts').hidden = !choice;
    if (!choice) return;
    const isPerson = choice.value === 'person';
    const main = $(isPerson ? 'person-contact' : 'guardian-contact');
    const other = $(isPerson ? 'guardian-contact' : 'person-contact');
    $('main-contact').append(main);
    $('alternate-contact').append(other);
    main.querySelectorAll('[data-primary-field]').forEach((el) => { el.required = true; });
    other.querySelectorAll('[data-primary-field]').forEach((el) => { el.required = false; clearError(el); });
    $('alternate-label').textContent = isPerson
      ? 'Erziehungsberechtigte Person ergänzen'
      : 'Kontaktdaten der betreuten Person ergänzen';
  }

  function updateBranches() {
    $('date-field').hidden = $('start').value !== 'datum';
    const funding = form.querySelector('input[name="funding"]:checked');
    $('award').hidden = !funding || funding.value !== 'bewilligt';
  }

  // --- Prüfung ---
  function message(el) {
    const v = el.validity;
    if (v.valueMissing) {
      if (el.id === 'privacy-read') return 'Bitte bestätigen Sie die Datenschutzhinweise.';
      return el.matches('select,[type=radio]') ? 'Bitte treffen Sie eine Auswahl.' : 'Bitte füllen Sie dieses Feld aus.';
    }
    if (el.id.endsWith('-zip')) return 'Geben Sie eine fünfstellige Postleitzahl ein.';
    if (v.typeMismatch) return 'Geben Sie eine gültige E-Mail-Adresse ein.';
    return 'Bitte prüfen Sie diese Angabe.';
  }

  const errorId = (el) => `error-${el.id || el.name}`;

  function clearError(el) {
    const field = el.closest('.field');
    if (!field) return;
    field.classList.remove('has-error');
    $(errorId(el))?.remove();
    el.removeAttribute('aria-invalid');
    if (el.getAttribute('aria-describedby') === errorId(el)) el.removeAttribute('aria-describedby');
  }

  function showError(el) {
    const field = el.closest('.field');
    if ($(errorId(el))) return;
    field.classList.add('has-error');
    const note = document.createElement('p');
    note.className = 'field-error';
    note.id = errorId(el);
    note.textContent = message(el);
    field.append(note);
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', note.id);
  }

  function validateStage() {
    const fields = [...stages[current].querySelectorAll('input,select,textarea')].filter((el) => !el.closest('[hidden]'));
    fields.forEach(clearError);
    const invalid = fields.filter((el) => !el.checkValidity());
    invalid.forEach(showError);
    if (!invalid.length) return true;
    for (let d = invalid[0].closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    invalid[0].focus();
    return false;
  }

  // --- Ereignisse ---
  form.addEventListener('input', (e) => {
    if (e.target.type === 'radio') form.querySelectorAll(`input[name="${e.target.name}"]`).forEach(clearError);
    else clearError(e.target);
  });
  form.addEventListener('change', (e) => {
    if (e.target.id === 'facility-open') updateFacility();
    if (e.target.name === 'primary-contact') updateContact();
    updateBranches();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateStage()) return;
    if (current < stages.length - 1) { showStage(current + 1); return; }
    // Prototyp: Es werden keine Daten versendet.
    form.hidden = true;
    $('confirmation').hidden = false;
    $('confirmation-heading').focus();
  });
  $('go-back').addEventListener('click', () => showStage(current - 1));
  $('open-privacy').addEventListener('click', () => $('privacy-dialog').showModal());
  document.querySelector('.confirmation-home').addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('input,select,textarea').forEach(clearError);
    updateFacility(); updateContact(); updateBranches();
    $('confirmation').hidden = true;
    form.hidden = false;
    showStage(0);
  });
})();
