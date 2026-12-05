'use strict';

/* ============================================================
 * Konstanten
 * ============================================================ */
const STORAGE_KEY = 'lernfortschritt-v2';
const LEGACY_KEY = 'lernfortschritt-v1';
const QUIZ_LENGTH = 10;

const COLORS = [
  { id: 'purple', name: 'Lila' },  { id: 'pink', name: 'Pink' },
  { id: 'green', name: 'Grün' },   { id: 'blue', name: 'Blau' },
  { id: 'orange', name: 'Orange' }, { id: 'teal', name: 'Türkis' },
  { id: 'red', name: 'Rot' },      { id: 'yellow', name: 'Gelb' }
];
const ICONS = ['📚', '📊', '🚀', '🌱', '🧠', '💡', '⚖️', '💻', '🧪', '🌍', '📈', '🗣️', '🎨', '🏛️', '🩺', '🧮'];

/* ============================================================
 * Speicher (localStorage)
 *   subjects: [{ id, name, color, icon, description,
 *                topics: [{ id, title, cards: [{ id, front, back }] }] }]
 *   cards:    cardId -> 'known' | 'learning'
 *   quiz:     'fachId:themaId|alle' -> { best, last, attempts }
 * ============================================================ */
function emptyStore() {
  return { version: 2, settings: { title: 'Mein Lernfortschritt', subtitle: '' }, subjects: [], cards: {}, quiz: {} };
}

let store = emptyStore();

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && Array.isArray(raw.subjects)) {
      store.settings = Object.assign(store.settings, raw.settings || {});
      mergeSubjects(normalizeSubjects(raw.subjects));
      store.cards = raw.cards || {};
      store.quiz = raw.quiz || {};
      return;
    }
    // Übernahme aus der ersten Version (feste Fächer aus data.js + eigene Karten)
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY));
    if (legacy) {
      store.settings.subtitle = 'Wintersemester';
      const subjects = templateSubjects();
      const custom = legacy.custom || {};
      const customCards = custom.cards || {};
      subjects.forEach(s => {
        s.topics.forEach(t => { if (customCards[t.id]) t.cards.push(...customCards[t.id]); });
        ((custom.topics || {})[s.id] || []).forEach(t =>
          s.topics.push({ id: t.id, title: t.title, cards: customCards[t.id] || [] }));
      });
      mergeSubjects(normalizeSubjects(subjects));
      store.cards = legacy.cards || {};
      store.quiz = legacy.quiz || {};
      save();
    }
  } catch (e) {
    console.error('Gespeicherte Daten konnten nicht gelesen werden', e);
  }
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); }
  catch (e) { toast('⚠️ Speichern fehlgeschlagen – ist der Browser-Speicher voll?'); }
}

function templateSubjects() {
  return typeof TEMPLATE_SUBJECTS !== 'undefined' ? JSON.parse(JSON.stringify(TEMPLATE_SUBJECTS)) : [];
}

/* ============================================================
 * Hilfsfunktionen
 * ============================================================ */
const $app = document.getElementById('app');

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function uid(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function pct(part, total) { return total ? Math.round((part / total) * 100) : 0; }
function same(a, b) { return String(a).trim().toLowerCase() === String(b).trim().toLowerCase(); }
function today() { return new Date().toISOString().slice(0, 10); }
function slugify(s) {
  return String(s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'fach';
}

function getSubject(sid) { return store.subjects.find(s => s.id === sid); }
function getTopic(subject, tid) { return subject.topics.find(t => t.id === tid); }
function allCards(subject) { return subject.topics.flatMap(t => t.cards); }
function nextColor() { return COLORS[store.subjects.length % COLORS.length].id; }

function statsOf(cards) {
  let known = 0, learning = 0;
  cards.forEach(c => {
    const st = store.cards[c.id];
    if (st === 'known') known++;
    else if (st === 'learning') learning++;
  });
  const total = cards.length;
  return { total, known, learning, fresh: total - known - learning, percent: pct(known, total) };
}

/** Entfernt Lernstand und Quiz-Ergebnisse gelöschter Karten/Themen/Fächer */
function forgetCards(cards) { cards.forEach(c => delete store.cards[c.id]); }
function forgetQuiz(prefix) {
  Object.keys(store.quiz).forEach(k => { if (k.startsWith(prefix)) delete store.quiz[k]; });
}

function ring(percent, size = 84) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (percent / 100) * c;
  return `
    <svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle class="ring-bg" cx="${size / 2}" cy="${size / 2}" r="${r}" />
      <circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}"
        stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" />
    </svg>
    <span class="ring-label">${percent}%</span>`;
}

function bar(stats) {
  const k = pct(stats.known, stats.total);
  const l = pct(stats.learning, stats.total);
  return `
    <div class="bar" title="${stats.known} gewusst · ${stats.learning} in Arbeit · ${stats.fresh} neu">
      <span class="bar-known" style="width:${k}%"></span>
      <span class="bar-learning" style="width:${l}%"></span>
    </div>`;
}

function quizInfo(key) {
  const q = store.quiz[key];
  if (!q) return '<span class="muted">Noch kein Quiz</span>';
  return `Quiz-Bestwert <strong>${q.best}%</strong> · ${q.attempts}× gespielt`;
}

function setNav(html) { document.getElementById('topnav').innerHTML = html || ''; }

function setColor(color) {
  if (color) document.body.setAttribute('data-color', color);
  else document.body.removeAttribute('data-color');
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 3500);
}

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

/* ---------- Dialog ---------- */
const $dialog = document.getElementById('dialog');
$dialog.addEventListener('click', e => {
  if (e.target === $dialog || e.target.closest('[data-close]')) $dialog.close();
});

function openDialog(html, onMount) {
  $dialog.innerHTML = `<div class="dialog-body">${html}</div>`;
  if (!$dialog.open) $dialog.showModal();
  if (onMount) onMount($dialog);
}
function closeDialog() { if ($dialog.open) $dialog.close(); }

/* ============================================================
 * Import / Export
 * ============================================================ */

/** Bringt importierte Fächer in eine saubere Form (fehlende ids/Farben = null) */
function normalizeSubjects(list) {
  const arr = v => (Array.isArray(v) ? v : []);
  return arr(list).filter(s => s && s.name && String(s.name).trim()).map(s => ({
    id: s.id ? String(s.id) : null,
    name: String(s.name).trim(),
    color: COLORS.some(c => c.id === s.color) ? s.color : null,
    icon: s.icon ? String(s.icon) : '📚',
    description: s.description ? String(s.description) : '',
    topics: arr(s.topics).filter(t => t && t.title && String(t.title).trim()).map(t => ({
      id: t.id ? String(t.id) : null,
      title: String(t.title).trim(),
      cards: arr(t.cards).filter(c => c && c.front && c.back).map(c => ({
        id: c.id ? String(c.id) : null,
        front: String(c.front).trim(),
        back: String(c.back).trim()
      }))
    }))
  }));
}

/**
 * Fügt Fächer zum Speicher hinzu. Gleichnamige Fächer/Themen werden zusammengeführt,
 * Karten mit identischer Vorderseite übersprungen.
 */
function mergeSubjects(list) {
  const res = { subjects: 0, topics: 0, cards: 0, skipped: 0 };
  const ids = new Set();
  store.subjects.forEach(s => {
    ids.add(s.id);
    s.topics.forEach(t => { ids.add(t.id); t.cards.forEach(c => ids.add(c.id)); });
  });
  const fresh = (id, prefix) => {
    if (!id || ids.has(id)) id = uid(prefix);
    ids.add(id);
    return id;
  };

  list.forEach(src => {
    let sub = store.subjects.find(s => same(s.name, src.name));
    if (!sub) {
      sub = {
        id: fresh(src.id, 'fach'), name: src.name, color: src.color || nextColor(),
        icon: src.icon || '📚', description: src.description || '', topics: []
      };
      store.subjects.push(sub);
      res.subjects++;
    }
    src.topics.forEach(st => {
      let topic = sub.topics.find(t => same(t.title, st.title));
      if (!topic) {
        topic = { id: fresh(st.id, 'thema'), title: st.title, cards: [] };
        sub.topics.push(topic);
        res.topics++;
      }
      st.cards.forEach(c => {
        if (topic.cards.some(x => same(x.front, c.front))) { res.skipped++; return; }
        topic.cards.push({ id: fresh(c.id, 'karte'), front: c.front, back: c.back });
        res.cards++;
      });
    });
  });
  return res;
}

/** Liest CSV/TSV (Trennzeichen ; Tab oder , – wird automatisch erkannt, Anführungszeichen erlaubt) */
function parseDelimited(text) {
  text = text.replace(/^﻿/, '');
  const firstLine = text.split(/\r?\n/).find(l => l.trim()) || '';
  let delim = ';', best = 0;
  ['\t', ';', ','].forEach(d => {
    const n = firstLine.split(d).length - 1;
    if (n > best) { best = n; delim = d; }
  });

  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else cell += ch;
    } else if (ch === '"' && cell.trim() === '') { quoted = true; cell = ''; }
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const HEADER_MAP = {
  fach: 'fach', subject: 'fach', modul: 'fach', kurs: 'fach',
  thema: 'thema', themengebiet: 'thema', topic: 'thema', kapitel: 'thema',
  vorderseite: 'front', frage: 'front', begriff: 'front', front: 'front', question: 'front',
  'rückseite': 'back', rueckseite: 'back', antwort: 'back', 'erklärung': 'back', definition: 'back', back: 'back', answer: 'back'
};

/** Tabellenzeilen -> [{ fach, thema, front, back }] */
function rowsToItems(rows) {
  rows = rows.map(r => r.map(c => (c || '').trim())).filter(r => r.some(Boolean));
  if (!rows.length) return [];

  let mapping = null;
  const head = rows[0].map(c => HEADER_MAP[c.toLowerCase().replace(/[^a-zäöüß]/g, '')]);
  if (head.includes('front') && head.includes('back')) { mapping = head; rows.shift(); }

  return rows.map(r => {
    if (mapping) {
      const it = {};
      mapping.forEach((k, i) => { if (k && r[i]) it[k] = r[i]; });
      return it;
    }
    let n = r.length;
    while (n && !r[n - 1]) n--;
    const c = r.slice(0, n);
    if (n >= 4) return { fach: c[0], thema: c[1], front: c[2], back: c.slice(3).join('; ') };
    if (n === 3) return { thema: c[0], front: c[1], back: c[2] };
    if (n === 2) return { front: c[0], back: c[1] };
    return {};
  }).filter(it => it.front && it.back);
}

function itemsToSubjects(items, defaultSubject, defaultTopic) {
  const subjects = [];
  items.forEach(it => {
    const sName = it.fach || defaultSubject;
    const tName = it.thema || defaultTopic;
    let s = subjects.find(x => same(x.name, sName));
    if (!s) { s = { name: sName, topics: [] }; subjects.push(s); }
    let t = s.topics.find(x => same(x.title, tName));
    if (!t) { t = { title: tName, cards: [] }; s.topics.push(t); }
    t.cards.push({ front: it.front, back: it.back });
  });
  return subjects;
}

/** JSON: Backup ({ subjects }), Fach-Objekte ({ name, topics }) oder Karten-Liste ([{ front, back }]) */
function importJson(data, ctx) {
  if (data && Array.isArray(data.subjects)) {
    const subjects = normalizeSubjects(data.subjects);
    if (ctx.replace) {
      const settings = Object.assign(emptyStore().settings, data.settings || {});
      store = emptyStore();
      store.settings = settings;
      const res = mergeSubjects(subjects);
      store.cards = data.cards || {};
      store.quiz = data.quiz || {};
      return res;
    }
    const res = mergeSubjects(subjects);
    Object.entries(data.cards || {}).forEach(([k, v]) => { if (!(k in store.cards)) store.cards[k] = v; });
    return res;
  }
  const list = Array.isArray(data) ? data : [data];
  if (list.some(x => x && Array.isArray(x.topics))) return mergeSubjects(normalizeSubjects(list));

  const items = list.map(x => x && ({
    fach: x.fach || x.subject || '',
    thema: x.thema || x.topic || '',
    front: x.front || x.frage || x.vorderseite || x.question || '',
    back: x.back || x.antwort || x.rueckseite || x['rückseite'] || x.answer || ''
  })).filter(x => x && x.front && x.back);
  return mergeSubjects(normalizeSubjects(itemsToSubjects(items, ctx.subjectName, ctx.topic)));
}

function importSummary(res) {
  if (!res.cards && !res.topics && !res.subjects) {
    return res.skipped ? `Keine neuen Karten – ${res.skipped} waren schon vorhanden.` : 'Es wurden keine Karten gefunden.';
  }
  const parts = [`✅ ${res.cards} Karten importiert`];
  if (res.subjects) parts.push(`${res.subjects} neue${res.subjects === 1 ? 's Fach' : ' Fächer'}`);
  if (res.topics) parts.push(`${res.topics} neue${res.topics === 1 ? 's Thema' : ' Themen'}`);
  let s = parts.join(', ');
  if (res.skipped) s += ` · ${res.skipped} doppelte übersprungen`;
  return s;
}

function csvCell(v) {
  v = String(v);
  return /[";\n\r\t]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}

function exportSubjectCsv(subject) {
  const lines = ['Fach;Thema;Vorderseite;Rückseite'];
  subject.topics.forEach(t => t.cards.forEach(c =>
    lines.push([subject.name, t.title, c.front, c.back].map(csvCell).join(';'))));
  download(`${slugify(subject.name)}-karteikarten.csv`, '﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8');
}

function downloadTemplate() {
  const lines = [
    'Fach;Thema;Vorderseite;Rückseite',
    'Statistik;Grundbegriffe;Was ist der Median?;Der mittlere Wert einer der Größe nach geordneten Datenreihe.',
    'Statistik;Grundbegriffe;Was ist die Spannweite?;Die Differenz zwischen größtem und kleinstem Wert.',
    'Marketing;Marketing-Mix;Wofür stehen die 4 P?;Product, Price, Place und Promotion.'
  ];
  download('karteikarten-vorlage.csv', '﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8');
}

function exportBackup() {
  const data = { ...store, exportedAt: new Date().toISOString() };
  download(`lernfortschritt-backup-${today()}.json`, JSON.stringify(data, null, 2), 'application/json');
  toast('💾 Backup wurde heruntergeladen.');
}

/* ---------- Dialog: Import ---------- */
function importDialog(preSubjectId, preTopic) {
  const hasSubjects = store.subjects.length > 0;
  openDialog(`
    <form id="import-form" class="form">
      <h2>📥 Inhalte importieren</h2>
      <p class="muted small">
        <strong>CSV / Excel / TXT:</strong> eine Karte pro Zeile, Spalten durch <code>;</code> oder Tab getrennt:<br>
        <code>Fach;Thema;Vorderseite;Rückseite</code> – „Fach“ und „Thema“ dürfen fehlen.<br>
        <strong>JSON:</strong> ein Backup dieser Seite.
      </p>
      <label class="file-drop">
        <input type="file" name="file" accept=".csv,.txt,.tsv,.json,text/csv,text/plain,application/json">
        <span id="file-label">📄 Datei auswählen …</span>
      </label>
      <label>… oder Text einfügen
        <textarea name="text" rows="4" placeholder="Grundbegriffe;Was ist ein Median?;Der mittlere Wert …"></textarea>
      </label>
      <div class="form-grid">
        <label>Ziel-Fach <span class="muted small">(wenn keine Fach-Spalte)</span>
          <select name="subject">
            ${store.subjects.map(s => `<option value="${s.id}" ${s.id === preSubjectId ? 'selected' : ''}>${esc(s.icon + ' ' + s.name)}</option>`).join('')}
            <option value="__new" ${hasSubjects ? '' : 'selected'}>＋ Neues Fach …</option>
          </select>
        </label>
        <label id="new-subject-field" ${hasSubjects ? 'hidden' : ''}>Name des neuen Fachs
          <input type="text" name="newsubject" maxlength="60" placeholder="z. B. Statistik">
        </label>
        <label>Thema <span class="muted small">(wenn keine Themen-Spalte)</span>
          <input type="text" name="topic" maxlength="80" value="${esc(preTopic || 'Allgemein')}">
        </label>
      </div>
      <label class="check"><input type="checkbox" name="replace"> <span>Bei Backup-Datei: alle vorhandenen Daten <strong>ersetzen</strong> (sonst hinzufügen)</span></label>
      <p class="form-msg" id="import-msg" role="alert"></p>
      <div class="dialog-actions">
        <button type="button" class="link-btn" id="dl-template">CSV-Vorlage herunterladen</button>
        <span class="spacer"></span>
        <button type="button" class="btn ghost" data-close>Abbrechen</button>
        <button class="btn primary" type="submit">Importieren</button>
      </div>
    </form>`, dlg => {
    const form = dlg.querySelector('form');
    const f = form.elements;
    const msg = t => { dlg.querySelector('#import-msg').textContent = t; };
    const toggleNew = () => { dlg.querySelector('#new-subject-field').hidden = f.subject.value !== '__new'; };
    f.subject.addEventListener('change', toggleNew);
    toggleNew();
    f.file.addEventListener('change', () => {
      dlg.querySelector('#file-label').textContent = f.file.files[0] ? '📄 ' + f.file.files[0].name : '📄 Datei auswählen …';
    });
    dlg.querySelector('#dl-template').addEventListener('click', downloadTemplate);

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const file = f.file.files[0];
      let text = f.text.value;
      let fileName = '';
      if (file) {
        try { text = await file.text(); fileName = file.name; }
        catch (err) { msg('Die Datei konnte nicht gelesen werden.'); return; }
      }
      if (!text.trim()) { msg('Bitte eine Datei auswählen oder Text einfügen.'); return; }

      const subjectName = f.subject.value === '__new'
        ? (f.newsubject.value.trim() || (fileName ? fileName.replace(/\.[^.]+$/, '') : 'Neues Fach'))
        : getSubject(f.subject.value).name;
      const ctx = { subjectName, topic: f.topic.value.trim() || 'Allgemein', replace: f.replace.checked };

      let res;
      try {
        const t = text.trim();
        if (t[0] === '{' || t[0] === '[') {
          res = importJson(JSON.parse(t), ctx);
        } else {
          const items = rowsToItems(parseDelimited(text));
          if (!items.length) {
            msg('Keine Karten erkannt. Jede Zeile braucht mindestens Vorderseite und Rückseite, getrennt durch ; oder Tab.');
            return;
          }
          res = mergeSubjects(normalizeSubjects(itemsToSubjects(items, ctx.subjectName, ctx.topic)));
        }
      } catch (err) {
        msg('Die Datei konnte nicht gelesen werden: ' + err.message);
        return;
      }
      save();
      closeDialog();
      toast(importSummary(res));
      route();
    });
  });
}

/* ---------- Dialog: Fach anlegen / bearbeiten ---------- */
function subjectDialog(subject) {
  const isNew = !subject;
  const s = subject || { name: '', icon: '📚', color: nextColor(), description: '' };
  const icons = ICONS.includes(s.icon) ? ICONS : [s.icon, ...ICONS];
  openDialog(`
    <form class="form" id="subject-form">
      <h2>${isNew ? 'Neues Fach' : 'Fach bearbeiten'}</h2>
      <label>Name des Fachs
        <input type="text" name="subjectname" required maxlength="60" value="${esc(s.name)}" placeholder="z. B. Statistik">
      </label>
      <label>Beschreibung <span class="muted small">(optional)</span>
        <input type="text" name="description" maxlength="120" value="${esc(s.description)}" placeholder="Worum geht es?">
      </label>
      <fieldset>
        <legend>Farbe</legend>
        <div class="swatches">
          ${COLORS.map(c => `
            <label class="swatch" data-color="${c.id}" title="${c.name}">
              <input type="radio" name="color" value="${c.id}" ${c.id === s.color ? 'checked' : ''}>
              <span aria-hidden="true"></span><span class="sr-only">${c.name}</span>
            </label>`).join('')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Symbol</legend>
        <div class="icons">
          ${icons.map(i => `
            <label class="icon-pick"><input type="radio" name="icon" value="${esc(i)}" ${i === s.icon ? 'checked' : ''}><span>${esc(i)}</span></label>`).join('')}
        </div>
      </fieldset>
      <div class="dialog-actions">
        <span class="spacer"></span>
        <button type="button" class="btn ghost" data-close>Abbrechen</button>
        <button class="btn primary" type="submit">${isNew ? 'Fach anlegen' : 'Speichern'}</button>
      </div>
    </form>`, dlg => {
    const form = dlg.querySelector('form');
    form.elements.subjectname.focus();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = form.elements;
      const data = {
        name: f.subjectname.value.trim(),
        description: f.description.value.trim(),
        color: f.color.value || s.color,
        icon: f.icon.value || '📚'
      };
      if (!data.name) return;
      if (isNew) {
        const ns = { id: uid('fach'), ...data, topics: [] };
        store.subjects.push(ns);
        save();
        closeDialog();
        location.hash = '#/fach/' + ns.id;
      } else {
        Object.assign(subject, data);
        save();
        closeDialog();
        route();
      }
    });
  });
}

/* ---------- Dialog: Seitentitel ---------- */
function settingsDialog() {
  openDialog(`
    <form class="form">
      <h2>Seite anpassen</h2>
      <label>Titel
        <input type="text" name="pagetitle" maxlength="60" required value="${esc(store.settings.title)}">
      </label>
      <label>Untertitel <span class="muted small">(z. B. Semester, optional)</span>
        <input type="text" name="subtitle" maxlength="60" value="${esc(store.settings.subtitle)}" placeholder="z. B. Wintersemester 2026/27">
      </label>
      <div class="dialog-actions">
        <span class="spacer"></span>
        <button type="button" class="btn ghost" data-close>Abbrechen</button>
        <button class="btn primary" type="submit">Speichern</button>
      </div>
    </form>`, dlg => {
    const form = dlg.querySelector('form');
    form.addEventListener('submit', e => {
      e.preventDefault();
      store.settings.title = form.elements.pagetitle.value.trim() || 'Mein Lernfortschritt';
      store.settings.subtitle = form.elements.subtitle.value.trim();
      save();
      closeDialog();
      route();
    });
  });
}

/* ============================================================
 * Router
 * ============================================================ */
let keyHandler = null;

function route() {
  if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
  setColor(null);
  document.title = store.settings.title;
  document.getElementById('brand-title').textContent = store.settings.title;

  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const subject = parts[0] === 'fach' ? getSubject(parts[1]) : null;
  const topic = subject && parts[3] && parts[3] !== 'alle' ? getTopic(subject, parts[3]) : null;

  if (subject && parts[2] === 'karten') renderCards(subject, topic);
  else if (subject && parts[2] === 'quiz') renderQuiz(subject, topic);
  else if (subject && parts[2] === 'thema' && topic) renderTopicEdit(subject, topic);
  else if (subject) renderSubject(subject);
  else renderDashboard();

  window.scrollTo(0, 0);
  $app.focus({ preventScroll: true });
}

window.addEventListener('hashchange', route);

/* ============================================================
 * Ansicht: Übersicht
 * ============================================================ */
function renderDashboard() {
  setNav('');
  const subjects = store.subjects;
  const all = subjects.flatMap(allCards);
  const total = statsOf(all);
  const quizzes = Object.values(store.quiz);
  const quizAvg = quizzes.length ? Math.round(quizzes.reduce((s, q) => s + q.best, 0) / quizzes.length) : null;

  const welcome = `
    <section class="welcome">
      <p class="done-emoji">🃏</p>
      <h2>Willkommen! Lege deine Lerninhalte an.</h2>
      <ol class="steps">
        <li><strong>Fach anlegen</strong>: Name, Farbe und Symbol wählen</li>
        <li><strong>Themen &amp; Karteikarten</strong> eintippen oder als CSV/Excel-Datei importieren</li>
        <li><strong>Lernen &amp; Quiz</strong>: Fortschritt pro Fach und Thema verfolgen</li>
      </ol>
      <div class="btn-row">
        <button class="btn primary" type="button" data-action="new-subject">＋ Erstes Fach anlegen</button>
        <button class="btn outline" type="button" data-action="import">📥 Datei importieren</button>
      </div>
      ${templateSubjects().length ? `<p class="small muted">oder <button type="button" class="link-btn" data-action="template">Beispiel-Fächer laden</button> (${templateSubjects().length} Fächer, ${templateSubjects().reduce((n, s) => n + s.topics.reduce((m, t) => m + t.cards.length, 0), 0)} Karten)</p>` : ''}
    </section>`;

  $app.innerHTML = `
    <section class="hero">
      <div>
        ${store.settings.subtitle ? `<p class="eyebrow">${esc(store.settings.subtitle)}</p>` : ''}
        <h1>${esc(store.settings.title)} <button type="button" class="icon-btn" data-action="settings" title="Titel ändern" aria-label="Titel ändern">✎</button></h1>
        <p class="lead">${subjects.length} ${subjects.length === 1 ? 'Fach' : 'Fächer'} · ${all.length} Karteikarten · ${total.known} davon sicher gewusst</p>
      </div>
      ${subjects.length ? `
      <div class="hero-stats">
        <div class="stat"><span class="stat-num">${total.percent}%</span><span class="stat-label">gelernt</span></div>
        <div class="stat"><span class="stat-num">${total.learning}</span><span class="stat-label">in Arbeit</span></div>
        <div class="stat"><span class="stat-num">${quizAvg === null ? '–' : quizAvg + '%'}</span><span class="stat-label">Ø Quiz-Bestwert</span></div>
      </div>` : ''}
    </section>

    ${subjects.length ? `
    <section class="subject-grid">
      ${subjects.map(s => {
        const st = statsOf(allCards(s));
        return `
          <div class="subject-tile" data-color="${s.color}">
            <a class="tile-link" href="#/fach/${s.id}" aria-label="${esc(s.name)} öffnen"></a>
            <div class="tile-head">
              <span class="tile-icon">${esc(s.icon)}</span>
              <div class="ring-wrap">${ring(st.percent)}</div>
            </div>
            <h2>${esc(s.name)}</h2>
            ${s.description ? `<p class="muted">${esc(s.description)}</p>` : ''}
            ${bar(st)}
            <ul class="tile-meta">
              <li><strong>${s.topics.length}</strong> Themen</li>
              <li><strong>${st.total}</strong> Karten</li>
              <li><strong>${st.known}</strong> gewusst</li>
            </ul>
            <p class="tile-quiz">${quizInfo(s.id + ':alle')}</p>
            <div class="tile-buttons">
              <a class="btn primary small" href="#/fach/${s.id}">Fach öffnen</a>
              <a class="btn outline small ${st.total >= 2 ? '' : 'disabled'}" href="#/fach/${s.id}/quiz/alle">✏️ Quiz starten</a>
            </div>
          </div>`;
      }).join('')}
      <button type="button" class="add-tile" data-action="new-subject">
        <span class="add-plus">＋</span>
        <span>Fach hinzufügen</span>
      </button>
    </section>

    <section class="legend">
      <span><i class="lg known"></i> gewusst</span>
      <span><i class="lg learning"></i> in Arbeit</span>
      <span><i class="lg fresh"></i> neu</span>
    </section>` : welcome}

    <section class="data-panel">
      <h2 class="section-title">Daten &amp; Sicherung</h2>
      <p class="small muted">Alles wird nur in diesem Browser gespeichert. Mit <strong>Backup exportieren</strong> und
        <strong>Importieren</strong> überträgst du Inhalte und Fortschritt z. B. vom Laptop aufs Handy.</p>
      <div class="btn-row left">
        <button class="btn outline small" type="button" data-action="import">📥 Importieren</button>
        <button class="btn outline small" type="button" data-action="backup" ${subjects.length ? '' : 'disabled'}>💾 Backup exportieren</button>
        <button class="btn ghost small" type="button" data-action="csv-template">📄 CSV-Vorlage</button>
        ${templateSubjects().length && subjects.length ? '<button class="btn ghost small" type="button" data-action="template">📚 Beispiel-Fächer laden</button>' : ''}
        ${subjects.length ? '<button class="btn ghost small danger" type="button" data-action="wipe">🗑 Alles löschen</button>' : ''}
      </div>
    </section>`;

  $app.querySelectorAll('[data-action]').forEach(el => el.addEventListener('click', () => {
    const a = el.dataset.action;
    if (a === 'new-subject') subjectDialog();
    else if (a === 'import') importDialog();
    else if (a === 'settings') settingsDialog();
    else if (a === 'backup') exportBackup();
    else if (a === 'csv-template') downloadTemplate();
    else if (a === 'template') {
      const res = mergeSubjects(normalizeSubjects(templateSubjects()));
      save();
      toast(importSummary(res));
      route();
    } else if (a === 'wipe') {
      if (!confirm('Wirklich ALLE Fächer, Karten und Lernfortschritte löschen?\n\nTipp: Vorher ein Backup exportieren.')) return;
      const settings = store.settings;
      store = emptyStore();
      store.settings = settings;
      save();
      toast('Alle Inhalte wurden gelöscht.');
      route();
    }
  }));
}

/* ============================================================
 * Ansicht: Fach (Themenliste)
 * ============================================================ */
function renderSubject(subject) {
  setColor(subject.color);
  setNav(`<a href="#/" class="nav-link">← Übersicht</a>`);

  const cards = allCards(subject);
  const st = statsOf(cards);

  $app.innerHTML = `
    <section class="subject-head">
      <div class="subject-title">
        <span class="tile-icon big">${esc(subject.icon)}</span>
        <div>
          <p class="eyebrow">Fach</p>
          <h1>${esc(subject.name)}</h1>
          ${subject.description ? `<p class="muted">${esc(subject.description)}</p>` : ''}
        </div>
      </div>
      <div class="ring-wrap large">${ring(st.percent, 110)}</div>
    </section>

    <section class="actions">
      <a class="btn primary ${st.total ? '' : 'disabled'}" href="#/fach/${subject.id}/karten/alle">🃏 Alle Karten lernen</a>
      <a class="btn outline ${st.total >= 2 ? '' : 'disabled'}" href="#/fach/${subject.id}/quiz/alle">✏️ Quiz über das ganze Fach</a>
      <span class="actions-info">${quizInfo(subject.id + ':alle')}</span>
    </section>

    <section class="topic-list">
      <div class="section-head">
        <h2 class="section-title">Themen</h2>
        <div class="btn-row left tight">
          <button class="btn ghost small" type="button" id="import-btn">📥 Importieren</button>
          <button class="btn ghost small" type="button" id="export-btn" ${st.total ? '' : 'disabled'}>⬇️ Als CSV exportieren</button>
          <button class="btn ghost small" type="button" id="edit-subject">✎ Fach bearbeiten</button>
        </div>
      </div>
      ${subject.topics.length ? subject.topics.map(t => topicRow(subject, t)).join('') : `
        <div class="empty-box">
          <p><strong>Noch keine Themen.</strong> Lege unten ein Thema an und tippe die Karteikarten ein –
          oder importiere eine CSV-/Excel-Datei mit vielen Karten auf einmal.</p>
        </div>`}
    </section>

    <section class="add-topic">
      <form id="add-topic-form" class="inline-form">
        <input type="text" name="topictitle" placeholder="Neues Thema anlegen …" required maxlength="80" aria-label="Name des neuen Themas">
        <button class="btn primary" type="submit">+ Thema</button>
      </form>
    </section>

    <section class="danger-zone">
      <button class="link-btn danger-text" type="button" id="delete-subject">Fach „${esc(subject.name)}“ löschen</button>
    </section>`;

  document.getElementById('add-topic-form').addEventListener('submit', e => {
    e.preventDefault();
    const title = e.target.elements.topictitle.value.trim();
    if (!title) return;
    const existing = subject.topics.find(t => same(t.title, title));
    if (existing) { location.hash = `#/fach/${subject.id}/thema/${existing.id}`; return; }
    const topic = { id: uid('thema'), title, cards: [] };
    subject.topics.push(topic);
    save();
    location.hash = `#/fach/${subject.id}/thema/${topic.id}`;
  });

  document.getElementById('import-btn').addEventListener('click', () => importDialog(subject.id));
  document.getElementById('export-btn').addEventListener('click', () => exportSubjectCsv(subject));
  document.getElementById('edit-subject').addEventListener('click', () => subjectDialog(subject));
  document.getElementById('delete-subject').addEventListener('click', () => {
    if (!confirm(`Das Fach „${subject.name}“ mit allen ${cards.length} Karten und dem Lernfortschritt löschen?`)) return;
    forgetCards(cards);
    forgetQuiz(subject.id + ':');
    store.subjects = store.subjects.filter(s => s !== subject);
    save();
    toast(`Fach „${subject.name}“ gelöscht.`);
    location.hash = '#/';
  });
}

function topicRow(subject, t) {
  const st = statsOf(t.cards);
  const base = `#/fach/${subject.id}`;
  return `
    <article class="topic">
      <div class="topic-main">
        <h3>${esc(t.title)}</h3>
        <p class="muted small">${st.total} Karten · ${st.known} gewusst · ${st.learning} in Arbeit · ${st.fresh} neu</p>
        ${bar(st)}
        <p class="small">${quizInfo(subject.id + ':' + t.id)}</p>
      </div>
      <div class="topic-actions">
        <a class="btn primary small ${st.total ? '' : 'disabled'}" href="${base}/karten/${t.id}">Karteikarten</a>
        <a class="btn outline small ${allCards(subject).length >= 2 && st.total ? '' : 'disabled'}" href="${base}/quiz/${t.id}">Quiz</a>
        <a class="btn ghost small" href="${base}/thema/${t.id}">✎ Bearbeiten</a>
      </div>
    </article>`;
}

/* ============================================================
 * Ansicht: Thema bearbeiten (Karten anlegen, ändern, löschen)
 * ============================================================ */
function renderTopicEdit(subject, topic) {
  setColor(subject.color);
  setNav(`<a href="#/fach/${subject.id}" class="nav-link">← ${esc(subject.name)}</a>`);

  $app.innerHTML = `
    <section class="study-head">
      <div>
        <p class="eyebrow">${esc(subject.name)} · Thema bearbeiten</p>
        <h1>${esc(topic.title)}</h1>
      </div>
      <div class="study-tools">
        <a class="btn primary small ${topic.cards.length ? '' : 'disabled'}" href="#/fach/${subject.id}/karten/${topic.id}">🃏 Lernen</a>
      </div>
    </section>

    <section class="panel">
      <form id="rename-form" class="inline-form">
        <input type="text" name="topictitle" value="${esc(topic.title)}" required maxlength="80" aria-label="Name des Themas">
        <button class="btn outline" type="submit">Umbenennen</button>
      </form>
    </section>

    <section class="panel">
      <h2 class="section-title">Neue Karteikarte</h2>
      <form id="new-card" class="card-form">
        <label>Vorderseite <span class="muted small">(Frage / Begriff)</span>
          <textarea name="front" rows="2" required></textarea>
        </label>
        <label>Rückseite <span class="muted small">(Antwort / Erklärung)</span>
          <textarea name="back" rows="3" required></textarea>
        </label>
        <div class="btn-row left">
          <button class="btn primary" type="submit">+ Karte hinzufügen</button>
          <button class="btn ghost" type="button" id="bulk-import">📥 Viele Karten auf einmal importieren</button>
        </div>
      </form>
    </section>

    <section>
      <h2 class="section-title">${topic.cards.length} ${topic.cards.length === 1 ? 'Karte' : 'Karten'} in diesem Thema</h2>
      ${topic.cards.length ? '<p class="small muted">Änderungen werden automatisch gespeichert, sobald du das Feld verlässt.</p>' : ''}
      <div class="edit-list">
        ${topic.cards.map((c, i) => `
          <div class="edit-card" data-id="${c.id}">
            <span class="edit-num">${i + 1}</span>
            <textarea data-field="front" rows="2" aria-label="Vorderseite Karte ${i + 1}">${esc(c.front)}</textarea>
            <textarea data-field="back" rows="2" aria-label="Rückseite Karte ${i + 1}">${esc(c.back)}</textarea>
            <button class="icon-btn danger" type="button" data-del="${c.id}" title="Karte löschen" aria-label="Karte ${i + 1} löschen">🗑</button>
          </div>`).join('') || '<p class="empty">Noch keine Karten – lege oben die erste an.</p>'}
      </div>
    </section>

    <section class="danger-zone">
      <button class="link-btn danger-text" type="button" id="delete-topic">Thema „${esc(topic.title)}“ löschen</button>
    </section>`;

  document.getElementById('rename-form').addEventListener('submit', e => {
    e.preventDefault();
    const title = e.target.elements.topictitle.value.trim();
    if (!title) return;
    topic.title = title;
    save();
    toast('Thema umbenannt.');
    route();
  });

  const newForm = document.getElementById('new-card');
  newForm.addEventListener('submit', e => {
    e.preventDefault();
    const front = newForm.elements.front.value.trim();
    const back = newForm.elements.back.value.trim();
    if (!front || !back) return;
    topic.cards.push({ id: uid('karte'), front, back });
    save();
    toast('✅ Karte hinzugefügt.');
    renderTopicEdit(subject, topic);
    document.getElementById('new-card').elements.front.focus();
  });

  document.getElementById('bulk-import').addEventListener('click', () => importDialog(subject.id, topic.title));

  $app.querySelectorAll('.edit-card textarea').forEach(ta => ta.addEventListener('change', () => {
    const card = topic.cards.find(c => c.id === ta.closest('.edit-card').dataset.id);
    const value = ta.value.trim();
    if (!card) return;
    if (!value) { ta.value = card[ta.dataset.field]; toast('Eine Karte braucht Vorder- und Rückseite.'); return; }
    card[ta.dataset.field] = value;
    save();
    toast('Gespeichert.');
  }));

  $app.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', () => {
    const card = topic.cards.find(c => c.id === btn.dataset.del);
    if (!card || !confirm('Diese Karte löschen?')) return;
    topic.cards = topic.cards.filter(c => c !== card);
    forgetCards([card]);
    save();
    renderTopicEdit(subject, topic);
  }));

  document.getElementById('delete-topic').addEventListener('click', () => {
    if (!confirm(`Das Thema „${topic.title}“ mit ${topic.cards.length} Karten löschen?`)) return;
    forgetCards(topic.cards);
    delete store.quiz[subject.id + ':' + topic.id];
    subject.topics = subject.topics.filter(t => t !== topic);
    save();
    toast('Thema gelöscht.');
    location.hash = '#/fach/' + subject.id;
  });
}

/* ============================================================
 * Ansicht: Karteikarten
 * ============================================================ */
function renderCards(subject, topic) {
  setColor(subject.color);
  setNav(`<a href="#/fach/${subject.id}" class="nav-link">← ${esc(subject.name)}</a>`);

  const pool = topic ? topic.cards : allCards(subject);
  const title = topic ? topic.title : 'Alle Themen';
  const tid = topic ? topic.id : 'alle';

  let onlyOpen = false;
  let deck = [];
  let idx = 0;
  let flipped = false;
  let sessionKnown = 0;

  function start() {
    const source = onlyOpen ? pool.filter(c => store.cards[c.id] !== 'known') : pool;
    deck = shuffle(source);
    idx = 0; flipped = false; sessionKnown = 0;
    draw();
  }

  function draw() {
    const st = statsOf(pool);
    const header = `
      <section class="study-head">
        <div>
          <p class="eyebrow">${esc(subject.name)} · Karteikarten</p>
          <h1>${esc(title)}</h1>
        </div>
        <div class="study-tools">
          <label class="switch">
            <input type="checkbox" id="only-open" ${onlyOpen ? 'checked' : ''}>
            <span>Nur nicht gewusste</span>
          </label>
          <button class="btn ghost small" id="restart" type="button">🔀 Neu mischen</button>
        </div>
      </section>
      <div class="study-progress">${bar(st)}<span class="small muted">${st.known}/${st.total} gewusst</span></div>`;

    if (!deck.length) {
      $app.innerHTML = header + `
        <div class="done-box">
          <p class="done-emoji">${pool.length ? '🎉' : '🗂️'}</p>
          <h2>${pool.length ? 'Alle Karten sind als gewusst markiert!' : 'Noch keine Karten vorhanden.'}</h2>
          <p class="muted">${pool.length ? 'Schalte „Nur nicht gewusste“ aus, um alle Karten zu wiederholen.' : 'Lege im Fach unter „✎ Bearbeiten“ Karten an oder importiere sie.'}</p>
          <a class="btn outline" href="#/fach/${subject.id}">Zurück zum Fach</a>
        </div>`;
      bindTools();
      return;
    }

    if (idx >= deck.length) {
      $app.innerHTML = header + `
        <div class="done-box">
          <p class="done-emoji">✅</p>
          <h2>Runde geschafft!</h2>
          <p>${sessionKnown} von ${deck.length} Karten gewusst.</p>
          <div class="btn-row">
            <button class="btn primary" id="again" type="button">Nochmal lernen</button>
            <a class="btn outline ${allCards(subject).length >= 2 ? '' : 'disabled'}" href="#/fach/${subject.id}/quiz/${tid}">Jetzt Quiz machen</a>
          </div>
        </div>`;
      document.getElementById('again').addEventListener('click', start);
      bindTools();
      return;
    }

    const card = deck[idx];
    const status = store.cards[card.id];
    $app.innerHTML = header + `
      <p class="counter">Karte ${idx + 1} von ${deck.length}
        ${status ? `<span class="tag ${status}">${status === 'known' ? 'gewusst' : 'in Arbeit'}</span>` : '<span class="tag">neu</span>'}
      </p>
      <div class="flashcard ${flipped ? 'flipped' : ''}" id="flashcard" role="button" tabindex="0"
           aria-label="Karteikarte, zum Umdrehen klicken">
        <div class="flashcard-inner">
          <div class="face front">
            <span class="face-label">Frage</span>
            <p>${esc(card.front)}</p>
            <span class="hint">Antippen oder Leertaste zum Umdrehen</span>
          </div>
          <div class="face back">
            <span class="face-label">Antwort</span>
            <p>${esc(card.back)}</p>
          </div>
        </div>
      </div>
      <div class="rate-row ${flipped ? '' : 'invisible'}">
        <button class="btn rate-learning" id="rate-learning" type="button">↺ Nochmal üben <kbd>1</kbd></button>
        <button class="btn rate-known" id="rate-known" type="button">✓ Gewusst <kbd>2</kbd></button>
      </div>`;

    document.getElementById('flashcard').addEventListener('click', flip);
    document.getElementById('rate-learning').addEventListener('click', () => rate('learning'));
    document.getElementById('rate-known').addEventListener('click', () => rate('known'));
    bindTools();
  }

  function bindTools() {
    const cb = document.getElementById('only-open');
    if (cb) cb.addEventListener('change', () => { onlyOpen = cb.checked; start(); });
    const rs = document.getElementById('restart');
    if (rs) rs.addEventListener('click', start);
  }

  function flip() {
    flipped = !flipped;
    document.getElementById('flashcard').classList.toggle('flipped', flipped);
    document.querySelector('.rate-row').classList.toggle('invisible', !flipped);
  }

  function rate(value) {
    if (!flipped || idx >= deck.length) return;
    store.cards[deck[idx].id] = value;
    if (value === 'known') sessionKnown++;
    save();
    idx++; flipped = false;
    draw();
  }

  keyHandler = e => {
    if (e.target.matches('input, textarea') || $dialog.open) return;
    if (idx >= deck.length) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
    else if (e.key === '1' || e.key === 'ArrowLeft') rate('learning');
    else if (e.key === '2' || e.key === 'ArrowRight') rate('known');
  };
  document.addEventListener('keydown', keyHandler);

  start();
}

/* ============================================================
 * Ansicht: Quiz (Multiple Choice, aus den Karten erzeugt)
 * ============================================================ */
function makeQuestion(card, distractorPool) {
  const wrong = shuffle(
    [...new Set(distractorPool.filter(c => c.id !== card.id && c.back !== card.back).map(c => c.back))]
  ).slice(0, 3);
  return { card, options: shuffle([card.back, ...wrong]) };
}

function renderQuiz(subject, topic) {
  setColor(subject.color);
  setNav(`<a href="#/fach/${subject.id}" class="nav-link">← ${esc(subject.name)}</a>`);

  const pool = topic ? topic.cards : allCards(subject);
  const title = topic ? topic.title : 'Ganzes Fach';
  const tid = topic ? topic.id : 'alle';
  const quizKey = subject.id + ':' + tid;

  let questions, idx, score, answered, mistakes, length;

  // Falsche Antworten möglichst aus demselben Thema (ähnlichere Antworten = anspruchsvolleres Quiz)
  const topicOfCard = {};
  subject.topics.forEach(t => t.cards.forEach(c => { topicOfCard[c.id] = t.cards; }));

  function start() {
    const subjectCards = allCards(subject);
    questions = shuffle(pool).slice(0, length).map(card => {
      const own = topicOfCard[card.id] || pool;
      return makeQuestion(card, own.length >= 4 ? own : subjectCards);
    });
    idx = 0; score = 0; answered = false; mistakes = [];
    draw();
  }

  function head() {
    return `
      <section class="study-head">
        <div>
          <p class="eyebrow">${esc(subject.name)} · Quiz</p>
          <h1>${esc(title)}</h1>
        </div>
        <div class="study-tools small">${quizInfo(quizKey)}</div>
      </section>`;
  }

  function setup() {
    const choices = [10, 20, pool.length].filter((n, i, a) => n <= pool.length && a.indexOf(n) === i);
    $app.innerHTML = head() + `
      <div class="done-box quiz-setup">
        <p class="done-emoji">✏️</p>
        <h2>Wie viele Fragen?</h2>
        <p class="muted">${pool.length} Karten stehen für dieses Quiz zur Verfügung.</p>
        <div class="length-options">
          ${choices.map(n => `<button class="btn ${n === pool.length ? 'primary' : 'outline'}" type="button" data-n="${n}">
            ${n === pool.length ? 'Alle ' + n + ' (Lernerfolg messen)' : n + ' Fragen'}</button>`).join('')}
        </div>
      </div>`;
    $app.querySelectorAll('[data-n]').forEach(b =>
      b.addEventListener('click', () => { length = Number(b.dataset.n); start(); }));
  }

  function draw() {
    if (!questions.length || allCards(subject).length < 2) {
      $app.innerHTML = head() + `
        <div class="done-box">
          <h2>Zu wenige Karten für ein Quiz</h2>
          <p class="muted">Für ein Quiz braucht das Fach mindestens 2 Karteikarten.</p>
          <a class="btn outline" href="#/fach/${subject.id}">Zurück zum Fach</a>
        </div>`;
      return;
    }
    if (idx >= questions.length) return finish();

    const q = questions[idx];
    $app.innerHTML = head() + `
      <div class="quiz-progress"><span style="width:${pct(idx, questions.length)}%"></span></div>
      <p class="counter">Frage ${idx + 1} von ${questions.length} · ${score} richtig</p>
      <div class="quiz-card">
        <p class="quiz-question">${esc(q.card.front)}</p>
        <div class="options">
          ${q.options.map((o, i) => `
            <button class="option" type="button" data-i="${i}">
              <span class="option-key">${String.fromCharCode(65 + i)}</span>
              <span>${esc(o)}</span>
            </button>`).join('')}
        </div>
        <div class="quiz-feedback" id="feedback"></div>
      </div>`;

    $app.querySelectorAll('.option').forEach(btn =>
      btn.addEventListener('click', () => answer(Number(btn.dataset.i))));
  }

  function answer(i) {
    if (answered) return;
    answered = true;
    const q = questions[idx];
    const chosen = q.options[i];
    const correct = chosen === q.card.back;
    if (correct) score++;
    else {
      mistakes.push({ q, chosen });
      store.cards[q.card.id] = 'learning'; // falsch beantwortete Karte wieder üben
      save();
    }

    $app.querySelectorAll('.option').forEach(btn => {
      const o = q.options[Number(btn.dataset.i)];
      btn.disabled = true;
      if (o === q.card.back) btn.classList.add('correct');
      else if (Number(btn.dataset.i) === i) btn.classList.add('wrong');
    });

    document.getElementById('feedback').innerHTML = `
      <p class="${correct ? 'ok' : 'nok'}">${correct ? 'Richtig! 🎉' : 'Leider falsch.'}</p>
      <button class="btn primary" id="next" type="button">${idx + 1 < questions.length ? 'Weiter →' : 'Auswertung'}</button>`;
    const next = document.getElementById('next');
    next.addEventListener('click', () => { idx++; answered = false; draw(); });
    next.focus();
  }

  function finish() {
    const result = pct(score, questions.length);
    const prev = store.quiz[quizKey] || { best: 0, attempts: 0 };
    const isRecord = result > prev.best || prev.attempts === 0;
    store.quiz[quizKey] = { best: Math.max(prev.best, result), last: result, attempts: prev.attempts + 1 };
    save();

    $app.innerHTML = head() + `
      <div class="done-box">
        <div class="ring-wrap large">${ring(result, 120)}</div>
        <h2>${score} von ${questions.length} richtig</h2>
        <p class="muted">${isRecord ? 'Neuer Bestwert! 🏆' : 'Bestwert: ' + store.quiz[quizKey].best + '%'}</p>
        <div class="btn-row">
          <button class="btn primary" id="again" type="button">Quiz wiederholen</button>
          <a class="btn outline" href="#/fach/${subject.id}/karten/${tid}">Karteikarten lernen</a>
        </div>
      </div>
      ${mistakes.length ? `
        <section class="mistakes">
          <h2 class="section-title">Das solltest du nochmal anschauen</h2>
          ${mistakes.map(m => `
            <div class="mistake">
              <p class="mistake-q">${esc(m.q.card.front)}</p>
              <p class="small"><span class="nok">Deine Antwort:</span> ${esc(m.chosen)}</p>
              <p class="small"><span class="ok">Richtig:</span> ${esc(m.q.card.back)}</p>
            </div>`).join('')}
        </section>` : ''}`;
    document.getElementById('again').addEventListener('click', start);
  }

  keyHandler = e => {
    if (!questions || idx >= questions.length || $dialog.open) return;
    const k = e.key.toUpperCase();
    const i = k.charCodeAt(0) - 65;
    if (!answered && k.length === 1 && i >= 0 && i < questions[idx].options.length) answer(i);
  };
  document.addEventListener('keydown', keyHandler);

  if (pool.length > QUIZ_LENGTH) setup();
  else { length = pool.length; questions = []; start(); }
}

/* ============================================================
 * Start
 * ============================================================ */
document.getElementById('reset-btn').addEventListener('click', () => {
  if (!confirm('Lernfortschritt und alle Quiz-Ergebnisse zurücksetzen?\n(Fächer, Themen und Karten bleiben erhalten.)')) return;
  store.cards = {};
  store.quiz = {};
  save();
  route();
});

loadStore();
route();
