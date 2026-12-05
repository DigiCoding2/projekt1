'use strict';

/* ============================================================
 * Speicher (localStorage)
 * ============================================================ */
const STORAGE_KEY = 'lernfortschritt-v1';

function defaultStore() {
  return {
    cards: {},                       // cardId -> 'known' | 'learning'
    quiz: {},                        // quizKey -> { best, last, attempts }
    custom: { topics: {}, cards: {} } // eigene Themen/Karten
  };
}

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!raw) return defaultStore();
    const s = defaultStore();
    return {
      cards: raw.cards || s.cards,
      quiz: raw.quiz || s.quiz,
      custom: {
        topics: (raw.custom && raw.custom.topics) || {},
        cards: (raw.custom && raw.custom.cards) || {}
      }
    };
  } catch (e) {
    return defaultStore();
  }
}

let store = loadStore();
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); }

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
  return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function pct(part, total) { return total ? Math.round((part / total) * 100) : 0; }

function getSubject(sid) { return SUBJECTS.find(s => s.id === sid); }

/** Themen eines Fachs inkl. eigener Themen und eigener Karten */
function topicsOf(subject) {
  const base = subject.topics.map(t => ({
    ...t,
    cards: [...t.cards, ...(store.custom.cards[t.id] || [])]
  }));
  const own = (store.custom.topics[subject.id] || []).map(t => ({
    ...t,
    custom: true,
    cards: store.custom.cards[t.id] || []
  }));
  return [...base, ...own];
}

function allCards(subject) { return topicsOf(subject).flatMap(t => t.cards); }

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

/* ============================================================
 * Router
 * ============================================================ */
let keyHandler = null;

function route() {
  if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
  document.body.removeAttribute('data-color');

  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const subject = parts[0] === 'fach' ? getSubject(parts[1]) : null;

  if (subject && parts[2] === 'karten') renderCards(subject, parts[3] || 'alle');
  else if (subject && parts[2] === 'quiz') renderQuiz(subject, parts[3] || 'alle');
  else if (subject) renderSubject(subject);
  else renderDashboard();

  window.scrollTo(0, 0);
  $app.focus({ preventScroll: true });
}

window.addEventListener('hashchange', route);

/* ============================================================
 * Ansicht: Dashboard
 * ============================================================ */
function renderDashboard() {
  setNav('');
  const all = SUBJECTS.flatMap(allCards);
  const total = statsOf(all);
  const quizzes = Object.values(store.quiz);
  const quizAvg = quizzes.length ? Math.round(quizzes.reduce((s, q) => s + q.best, 0) / quizzes.length) : null;

  $app.innerHTML = `
    <section class="hero">
      <div>
        <p class="eyebrow">Wintersemester</p>
        <h1>Mein Lernfortschritt</h1>
        <p class="lead">3 Fächer · ${all.length} Karteikarten · ${total.known} davon sicher gewusst</p>
      </div>
      <div class="hero-stats">
        <div class="stat"><span class="stat-num">${total.percent}%</span><span class="stat-label">gelernt</span></div>
        <div class="stat"><span class="stat-num">${total.learning}</span><span class="stat-label">in Arbeit</span></div>
        <div class="stat"><span class="stat-num">${quizAvg === null ? '–' : quizAvg + '%'}</span><span class="stat-label">Ø Quiz-Bestwert</span></div>
      </div>
    </section>

    <section class="subject-grid">
      ${SUBJECTS.map(s => {
        const topics = topicsOf(s);
        const st = statsOf(allCards(s));
        return `
          <div class="subject-tile" data-color="${s.color}">
            <div class="tile-head">
              <span class="tile-icon">${s.icon}</span>
              <div class="ring-wrap">${ring(st.percent)}</div>
            </div>
            <h2>${esc(s.name)}</h2>
            <p class="muted">${esc(s.description)}</p>
            ${bar(st)}
            <ul class="tile-meta">
              <li><strong>${topics.length}</strong> Themen</li>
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
    </section>

    <section class="legend">
      <span><i class="lg known"></i> gewusst</span>
      <span><i class="lg learning"></i> in Arbeit</span>
      <span><i class="lg fresh"></i> neu</span>
    </section>`;
}

/* ============================================================
 * Ansicht: Fach (Themenliste)
 * ============================================================ */
function renderSubject(subject) {
  document.body.setAttribute('data-color', subject.color);
  setNav(`<a href="#/" class="nav-link">← Übersicht</a>`);

  const topics = topicsOf(subject);
  const st = statsOf(allCards(subject));

  $app.innerHTML = `
    <section class="subject-head">
      <div class="subject-title">
        <span class="tile-icon big">${subject.icon}</span>
        <div>
          <p class="eyebrow">Fach</p>
          <h1>${esc(subject.name)}</h1>
          <p class="muted">${esc(subject.description)}</p>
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
      <h2 class="section-title">Themen</h2>
      ${topics.length ? topics.map(t => topicRow(subject, t)).join('') : '<p class="empty">Noch keine Themen vorhanden.</p>'}
    </section>

    <section class="add-topic">
      <form id="add-topic-form" class="inline-form">
        <input type="text" name="title" placeholder="Neues Thema anlegen …" required maxlength="80">
        <button class="btn primary" type="submit">+ Thema</button>
      </form>
    </section>`;

  // Events
  document.getElementById('add-topic-form').addEventListener('submit', e => {
    e.preventDefault();
    const title = e.target.title.value.trim();
    if (!title) return;
    (store.custom.topics[subject.id] = store.custom.topics[subject.id] || [])
      .push({ id: uid(subject.id.slice(0, 2)), title });
    save();
    renderSubject(subject);
  });

  $app.querySelectorAll('[data-toggle-add]').forEach(btn => {
    btn.addEventListener('click', () => {
      const form = document.getElementById('add-' + btn.dataset.toggleAdd);
      form.hidden = !form.hidden;
      if (!form.hidden) form.front.focus();
    });
  });

  $app.querySelectorAll('.add-card-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const front = form.front.value.trim();
      const back = form.back.value.trim();
      if (!front || !back) return;
      const tid = form.dataset.topic;
      (store.custom.cards[tid] = store.custom.cards[tid] || [])
        .push({ id: uid('karte'), front, back });
      save();
      renderSubject(subject);
    });
  });

  $app.querySelectorAll('[data-delete-topic]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tid = btn.dataset.deleteTopic;
      if (!confirm('Dieses eigene Thema inkl. seiner Karten löschen?')) return;
      (store.custom.cards[tid] || []).forEach(c => delete store.cards[c.id]);
      delete store.custom.cards[tid];
      delete store.quiz[subject.id + ':' + tid];
      store.custom.topics[subject.id] = (store.custom.topics[subject.id] || []).filter(t => t.id !== tid);
      save();
      renderSubject(subject);
    });
  });
}

function topicRow(subject, t) {
  const st = statsOf(t.cards);
  const base = `#/fach/${subject.id}`;
  return `
    <article class="topic">
      <div class="topic-main">
        <h3>${esc(t.title)} ${t.demo ? '<span class="tag">Platzhalter</span>' : ''}${t.custom ? '<span class="tag">eigenes Thema</span>' : ''}</h3>
        <p class="muted small">${st.total} Karten · ${st.known} gewusst · ${st.learning} in Arbeit · ${st.fresh} neu</p>
        ${bar(st)}
        <p class="small">${quizInfo(subject.id + ':' + t.id)}</p>
      </div>
      <div class="topic-actions">
        <a class="btn primary small ${st.total ? '' : 'disabled'}" href="${base}/karten/${t.id}">Karteikarten</a>
        <a class="btn outline small ${allCards(subject).length >= 2 && st.total ? '' : 'disabled'}" href="${base}/quiz/${t.id}">Quiz</a>
        <button class="btn ghost small" type="button" data-toggle-add="${t.id}">+ Karte</button>
        ${t.custom ? `<button class="btn ghost small danger" type="button" data-delete-topic="${t.id}">Löschen</button>` : ''}
      </div>
      <form class="add-card-form" id="add-${t.id}" data-topic="${t.id}" hidden>
        <textarea name="front" placeholder="Vorderseite: Frage / Begriff" required rows="2"></textarea>
        <textarea name="back" placeholder="Rückseite: Antwort / Erklärung" required rows="2"></textarea>
        <button class="btn primary small" type="submit">Karte speichern</button>
      </form>
    </article>`;
}

/* ============================================================
 * Ansicht: Karteikarten
 * ============================================================ */
function renderCards(subject, tid) {
  document.body.setAttribute('data-color', subject.color);
  setNav(`<a href="#/fach/${subject.id}" class="nav-link">← ${esc(subject.name)}</a>`);

  const topic = tid === 'alle' ? null : topicsOf(subject).find(t => t.id === tid);
  const pool = topic ? topic.cards : allCards(subject);
  const title = topic ? topic.title : 'Alle Themen';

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
          <p class="done-emoji">🎉</p>
          <h2>${pool.length ? 'Alle Karten sind als gewusst markiert!' : 'Noch keine Karten vorhanden.'}</h2>
          <p class="muted">${pool.length ? 'Schalte „Nur nicht gewusste" aus, um alle Karten zu wiederholen.' : 'Füge im Fach über „+ Karte" eigene Karten hinzu.'}</p>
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
            <span class="hint">Klicken oder Leertaste zum Umdrehen</span>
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

    const fc = document.getElementById('flashcard');
    fc.addEventListener('click', flip);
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
    if (e.target.matches('input, textarea')) return;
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
const QUIZ_LENGTH = 10;

function buildQuiz(pool, distractorPool, length) {
  return shuffle(pool).slice(0, length || QUIZ_LENGTH).map(card => {
    const wrong = shuffle(
      [...new Set(distractorPool.filter(c => c.id !== card.id && c.back !== card.back).map(c => c.back))]
    ).slice(0, 3);
    return { card, options: shuffle([card.back, ...wrong]) };
  });
}

function renderQuiz(subject, tid) {
  document.body.setAttribute('data-color', subject.color);
  setNav(`<a href="#/fach/${subject.id}" class="nav-link">← ${esc(subject.name)}</a>`);

  const topic = tid === 'alle' ? null : topicsOf(subject).find(t => t.id === tid);
  const pool = topic ? topic.cards : allCards(subject);
  const title = topic ? topic.title : 'Ganzes Fach';
  const quizKey = subject.id + ':' + (topic ? topic.id : 'alle');

  let questions, idx, score, answered, mistakes, length;

  // Falsche Antworten möglichst aus demselben Thema (ähnlichere Antworten = schwierigeres Quiz)
  const topicOfCard = {};
  topicsOf(subject).forEach(t => t.cards.forEach(c => { topicOfCard[c.id] = t.cards; }));

  function start() {
    const subjectCards = allCards(subject);
    questions = shuffle(pool).slice(0, length).map(card => {
      const own = topicOfCard[card.id] || pool;
      const distractors = own.length >= 4 ? own : subjectCards;
      return buildQuiz([card], distractors, 1)[0];
    });
    idx = 0; score = 0; answered = false; mistakes = [];
    draw();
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
      b.addEventListener('click', () => { length = Number(b.dataset.n); start(); })
    );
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
    const progress = pct(idx, questions.length);
    $app.innerHTML = head() + `
      <div class="quiz-progress"><span style="width:${progress}%"></span></div>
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
      btn.addEventListener('click', () => answer(Number(btn.dataset.i)))
    );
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
    if (!questions || idx >= questions.length) return;
    const k = e.key.toUpperCase();
    const i = k.charCodeAt(0) - 65;
    if (!answered && k.length === 1 && i >= 0 && i < questions[idx].options.length) answer(i);
  };
  document.addEventListener('keydown', keyHandler);

  if (pool.length > QUIZ_LENGTH) setup();
  else { length = pool.length; start(); }
}

/* ============================================================
 * Start
 * ============================================================ */
document.getElementById('reset-btn').addEventListener('click', () => {
  if (!confirm('Gesamten Lernfortschritt und alle Quiz-Ergebnisse zurücksetzen?\n(Eigene Themen und Karten bleiben erhalten.)')) return;
  store.cards = {};
  store.quiz = {};
  save();
  route();
});

route();
