(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const form = $('funnel');
  const stages = [...form.querySelectorAll('.fx-st:not(.fx-done)')];
  const rail = [...form.querySelectorAll('.fx-steps li')];
  const picked = (name) => form.querySelector(`input[name="${name}"]:checked`);
  let current = 0;
  let furthest = 0;

  function go(index) {
    const finished = index === stages.length;
    const back = index < current;
    current = index;
    if (!finished) furthest = Math.max(furthest, index);
    stages.forEach((stage, i) => {
      stage.classList.toggle('on', i === index);
      stage.classList.toggle('back', back);
    });
    $('fx-done').classList.toggle('on', finished);
    form.classList.toggle('is-done', finished);
    rail.forEach((item, i) => {
      item.classList.toggle('on', i === index);
      item.classList.toggle('done', finished || (i < furthest && i !== index));
      item.toggleAttribute('aria-current', false);
      if (i === index) item.setAttribute('aria-current', 'step');
      item.firstElementChild.disabled = finished || i > furthest;
    });
    const percent = Math.round((index / stages.length) * 100);
    $('fx-percent').textContent = percent;
    $('fx-bar').style.width = `${percent}%`;
    $('fx-count').textContent = `${Math.min(index + 1, stages.length)} von ${stages.length}`;
    $('fx-back').hidden = index === 0;
    $('fx-next-label').textContent = index === stages.length - 1 ? 'Anfrage senden' : 'Weiter';
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: 'start' });
    form.querySelector('.fx-st.on h3').focus({ preventScroll: true });
  }

  // "Bisher gewählt"
  function updateTags() {
    const tags = [...form.querySelectorAll('input[name="facility-type"]:checked,#facility-open:checked,input[name="need"]:checked,input[name="start"]:checked,input[name="funding"]:checked')]
      .map((el) => (el.closest('label').querySelector('b') || el.nextElementSibling).textContent.trim());
    const box = $('fx-tags');
    box.replaceChildren(...(tags.length ? tags : ['Noch nichts ausgewählt']).map((text) => {
      const tag = document.createElement('span');
      tag.textContent = text;
      if (!tags.length) tag.className = 'ph';
      return tag;
    }));
  }

  // Abhängige Felder
  function updateBranches() {
    const open = $('facility-open').checked;
    $('facility-known').hidden = open;
    $('facility-extra').hidden = open;
    $('facility-open-hint').hidden = !open;
    form.querySelectorAll('[data-open-facility]').forEach((el) => { el.hidden = !open; });
    form.querySelectorAll('[data-known-facility]').forEach((el) => {
      el.required = !open;
      if (open) clearError(el);
    });
    $('date-field').hidden = picked('start')?.value !== 'datum';
    $('award').hidden = picked('funding')?.value !== 'bewilligt';
  }

  function updateContact() {
    const choice = picked('primary-contact');
    $('contacts').hidden = !choice;
    if (!choice) return;
    const isPerson = choice.value === 'person';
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
      return el.type === 'radio' ? 'Bitte treffen Sie eine Auswahl.' : 'Bitte füllen Sie dieses Feld aus.';
    }
    if (el.id.endsWith('-zip')) return 'Geben Sie eine fünfstellige Postleitzahl ein.';
    if (el.validity.typeMismatch) return 'Geben Sie eine gültige E-Mail-Adresse ein.';
    return 'Bitte prüfen Sie diese Angabe.';
  }

  function clearError(el) {
    const note = $(errorId(el));
    if (!note) return;
    note.remove();
    el.closest('.field').classList.remove('has-error');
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
    el.closest('.field').classList.add('has-error');
    el.closest('.field').append(note);
  }

  function validate() {
    const fields = [...stages[current].querySelectorAll('input,textarea')].filter((el) => !el.closest('[hidden]'));
    fields.forEach((el) => { if (el.closest('.field')) clearError(el); });
    const invalid = fields.filter((el) => !el.checkValidity());
    invalid.forEach(showError);
    if (!invalid.length) return true;
    for (let d = invalid[0].closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    invalid[0].focus({ preventScroll: true });
    invalid[0].closest('.field').scrollIntoView({ block: 'center' });
    return false;
  }

  // Ereignisse
  form.addEventListener('input', (event) => clearError(event.target));
  form.addEventListener('change', (event) => {
    updateBranches();
    if (event.target.name === 'primary-contact') updateContact();
    updateTags();
  });
  // Freiwillige Einzelauswahl lässt sich durch erneutes Antippen aufheben
  form.querySelectorAll('input[type="radio"]').forEach((radio) => {
    let wasChecked = false;
    radio.closest('label').addEventListener('pointerdown', () => { wasChecked = radio.checked; });
    radio.addEventListener('click', () => {
      if (wasChecked && !radio.required) {
        radio.checked = false;
        updateTags();
      }
      wasChecked = false;
    });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    // Prototyp: Es werden keine Daten versendet.
    if (current >= stages.length || !validate()) return;
    if (current === stages.length - 1) {
      // Frühere Schritte können nachträglich geändert worden sein
      const broken = stages.findIndex((stage) => [...stage.querySelectorAll('input,textarea')].some((el) => !el.closest('[hidden]') && !el.checkValidity()));
      if (broken !== -1) { go(broken); validate(); return; }
    }
    go(current + 1);
  });
  $('fx-back').addEventListener('click', () => go(current - 1));
  rail.forEach((item, i) => item.firstElementChild.addEventListener('click', () => {
    if (i < current || (i > current && validate())) go(i);
  }));
  $('open-privacy').addEventListener('click', () => $('privacy-dialog').showModal());
  $('fx-again').addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('details').forEach((d) => { d.open = false; });
    updateBranches();
    updateContact();
    updateTags();
    furthest = 0;
    go(0);
  });
})();
