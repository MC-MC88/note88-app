(function () {
  'use strict';

  const Bridge = window.AndroidBridge || null;
  const I = window.I18N;
  const T = I.t;
  const STORE_KEY = 'note88_state_v2';
  const IS_WEB = !Bridge;
  const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const BLACKLETTER = ['unifraktur', 'unifrakturcook', 'pirata', 'grenze', 'medieval'];

  const FONTS = [
    { id: 'unifraktur', name: 'Old English · UnifrakturMaguntia', css: "'UnifrakturMaguntia','Amiri','IM Fell English',serif" },
    { id: 'unifrakturcook', name: 'Old English · UnifrakturCook', css: "'UnifrakturCook','Amiri','IM Fell English',serif" },
    { id: 'pirata', name: 'Gothic · Pirata One', css: "'Pirata One','Amiri',serif" },
    { id: 'grenze', name: 'Gothic · Grenze Gotisch', css: "'Grenze Gotisch','Amiri',serif" },
    { id: 'medieval', name: 'Medieval · MedievalSharp', css: "'MedievalSharp','Amiri',serif" },
    { id: 'cinzel', name: 'Roman · Cinzel Decorative', css: "'Cinzel Decorative','Amiri',serif" },
    { id: 'fell', name: 'Classic · IM Fell English', css: "'IM Fell English','Amiri',Georgia,serif" },
    { id: 'amiri', name: 'Naskh · Amiri', css: "'Amiri','Traditional Arabic',serif" },
    { id: 'cairo', name: 'Modern · Cairo', css: "'Cairo',system-ui,sans-serif" },
    { id: 'plain', name: 'Plain · Serif', css: "Georgia,'Times New Roman',serif" }
  ];
  const FONT_IDS = FONTS.map(f => f.id);
  const THEMES = [
    { id: 'parchment', swatch: 'linear-gradient(135deg,#f4e8c9,#d5bb87)', bar: '#E9D7AC', dark: false, pdf: { paper: '#F4E8C9', ink: '#3A2916', soft: '#7A6242', accent: '#8A5A24' } },
    { id: 'vintage', swatch: 'linear-gradient(140deg,#c2a072,#7c5c34)', bar: '#B8956A', dark: false, pdf: { paper: '#DCC49A', ink: '#2A1A0A', soft: '#6A4A28', accent: '#5C3A12' } },
    { id: 'scroll', swatch: 'linear-gradient(180deg,#e0c69c,#b58f5c)', bar: '#D9BD90', dark: false, pdf: { paper: '#E8D0A4', ink: '#33220F', soft: '#6E5228', accent: '#7A4F1C' } },
    { id: 'midnight', swatch: 'linear-gradient(160deg,#1b2540,#0a0f1e)', bar: '#0F1526', dark: true, pdf: { paper: '#FFFFFF', ink: '#141A2E', soft: '#5A627A', accent: '#4F5FD6' } },
    { id: 'amoled', swatch: 'linear-gradient(160deg,#1a1a1a,#000)', bar: '#000000', dark: true, pdf: { paper: '#FFFFFF', ink: '#111111', soft: '#666666', accent: '#B07A00' } },
    { id: 'forest', swatch: 'linear-gradient(160deg,#1c3a2a,#0a1610)', bar: '#0E1E15', dark: true, pdf: { paper: '#FFFFFF', ink: '#10261A', soft: '#4F6F5B', accent: '#2E8B57' } },
    { id: 'ocean', swatch: 'linear-gradient(160deg,#eaf7fc,#9fd0e4)', bar: '#DCEFF7', dark: false, pdf: { paper: '#EAF7FC', ink: '#12303D', soft: '#4B7385', accent: '#0B7A9E' } },
    { id: 'rose', swatch: 'linear-gradient(160deg,#fdeff3,#eeb0c4)', bar: '#FAE3EA', dark: false, pdf: { paper: '#FDEFF3', ink: '#3D1F28', soft: '#8A5565', accent: '#C2416C' } }
  ];
  const THEME_IDS = THEMES.map(t => t.id);
  const THEME_MAP = {};
  THEMES.forEach(t => { THEME_MAP[t.id] = t; });
  const VIEWS = ['list', 'sticky', 'widget'];
  const TABS = ['notes', 'tasks'];
  const LANGS = ['auto', 'ar', 'fr', 'en'];
  const BARS = {
    list: ['#EAE6E0', false],
    sticky: ['#26241F', true],
    widget: ['#0B0D12', true]
  };
  const KB_ROWS = [
    ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
    ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط', 'ذ'],
    ['ئ', 'ء', 'ؤ', 'ر', 'ى', 'ة', 'و', 'ز', 'ظ', 'ـ', '،', '؟'],
    ['أ', 'إ', 'آ', 'َ', 'ُ', 'ِ', 'ّ', 'ْ', 'ً', 'ٌ', 'ٍ', '.']
  ];

  const KB_EN = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
    ['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'û', 'î', 'ô', 'œ']
  ];
  const KB_NUM = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'],
    ['-', '/', ':', ';', '(', ')', '$', '&', '@', '"'],
    ['.', ',', '؟', '!', '?', '،', '؛', '_', '#', '%']
  ];
  let kbMode = 'ar';
  let kbLetters = 'ar';
  let kbShift = false;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const makeNote = (title, body) => ({ id: uid(), title: title || '', body: body || '', updated: Date.now(), pinned: false });
  const makeTask = text => ({ id: uid(), text: text, done: false, created: Date.now() });

  let state = defaults();
  let taskFilter = 'all';
  let saveTimer = null;
  let toastTimer = null;
  let drawerOpen = false;
  let lastField = null;
  let modalResolve = null;
  let editingTask = null;
  let noteQuery = '';

  function defaults() {
    return {
      v: 2,
      notes: [],
      activeId: null,
      tasks: [],
      prefs: { font: 'unifraktur', size: 28, theme: 'parchment', keyboard: false, view: 'list', tab: 'notes', lang: 'auto', pdfPlain: false }
    };
  }

  function normalize(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const s = defaults();
    if (Array.isArray(raw.notes)) {
      s.notes = raw.notes.filter(n => n && typeof n === 'object').map(n => ({
        id: String(n.id || uid()),
        title: String(n.title || ''),
        body: String(n.body || ''),
        updated: Number(n.updated) || Date.now(),
        pinned: !!n.pinned
      }));
    }
    if (Array.isArray(raw.tasks)) {
      s.tasks = raw.tasks.filter(t => t && typeof t === 'object' && String(t.text || '').trim()).map(t => ({
        id: String(t.id || uid()),
        text: String(t.text),
        done: !!t.done,
        created: Number(t.created) || Date.now()
      }));
    }
    const p = raw.prefs && typeof raw.prefs === 'object' ? raw.prefs : {};
    if (FONT_IDS.includes(p.font)) s.prefs.font = p.font;
    s.prefs.size = clamp(Number(p.size) || 28, 18, 60);
    const themeId = p.theme || p.paper;
    if (THEME_IDS.includes(themeId)) s.prefs.theme = themeId;
    s.prefs.keyboard = !!p.keyboard;
    if (VIEWS.includes(p.view)) s.prefs.view = p.view;
    if (TABS.includes(p.tab)) s.prefs.tab = p.tab;
    if (LANGS.includes(p.lang)) s.prefs.lang = p.lang;
    s.prefs.pdfPlain = !!p.pdfPlain;
    s.activeId = s.notes.some(n => n.id === raw.activeId) ? raw.activeId : (s.notes[0] ? s.notes[0].id : null);
    return s;
  }

  function readStored() {
    let raw = '';
    try {
      raw = Bridge ? Bridge.loadState() : (localStorage.getItem(STORE_KEY) || '');
    } catch (e) {
      raw = '';
    }
    if (!raw) return null;
    try {
      return normalize(JSON.parse(raw));
    } catch (e) {
      return null;
    }
  }

  function persistNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    const json = JSON.stringify(state);
    try {
      if (Bridge) Bridge.saveState(json);
      else localStorage.setItem(STORE_KEY, json);
    } catch (e) {
      return;
    }
  }

  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persistNow, 350);
  }

  function deviceLang() {
    let tag = '';
    try {
      tag = Bridge ? Bridge.getLocale() : ((navigator.languages && navigator.languages[0]) || navigator.language || '');
    } catch (e) {
      tag = '';
    }
    return I.detect(tag);
  }

  function resolveLang() {
    return state.prefs.lang !== 'auto' ? state.prefs.lang : deviceLang();
  }

  function fmtShort(ts) {
    const d = new Date(ts);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString(I.locale(), { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString(I.locale(), { day: 'numeric', month: 'short' });
  }

  function fmtLong(ts) {
    return new Date(ts).toLocaleDateString(I.locale(), { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function translateStatic() {
    $$('[data-i18n]').forEach(el => { el.textContent = T(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = T(el.dataset.i18nPh); });
    $$('[data-i18n-title]').forEach(el => {
      const v = T(el.dataset.i18nTitle);
      el.title = v;
      el.setAttribute('aria-label', v);
    });
  }

  function buildSelects() {
    const fs = $('#fontSelect');
    fs.innerHTML = '';
    FONTS.forEach(f => {
      const o = document.createElement('option');
      o.value = f.id;
      o.textContent = f.name;
      fs.appendChild(o);
    });
    refreshLangSelect();
  }

  function buildThemes() {
    const box = $('#themes');
    box.innerHTML = '';
    THEMES.forEach(th => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'theme-btn';
      b.dataset.themeId = th.id;
      const sw = document.createElement('span');
      sw.className = 'swatch';
      sw.style.background = th.swatch;
      const label = document.createElement('span');
      label.dataset.i18n = 'theme_' + th.id;
      label.textContent = T('theme_' + th.id);
      b.appendChild(sw);
      b.appendChild(label);
      b.addEventListener('click', () => {
        state.prefs.theme = th.id;
        applyPrefs();
        saveSoon();
      });
      box.appendChild(b);
    });
  }

  function refreshLangSelect() {
    const ls = $('#langSelect');
    ls.innerHTML = '';
    LANGS.forEach(code => {
      const o = document.createElement('option');
      o.value = code;
      o.textContent = code === 'auto' ? T('lang_auto') : I.names[code];
      ls.appendChild(o);
    });
    ls.value = state.prefs.lang;
  }

  function applyLang() {
    const code = I.set(resolveLang());
    document.documentElement.lang = code;
    document.documentElement.dir = I.dir();
    translateStatic();
    refreshLangSelect();
    $('#vkbdToggleSub').textContent = state.prefs.keyboard ? T('kb_hide') : T('kb_show');
    buildKeyboard();
    renderNotesList();
    renderTasks();
    updateWordCount();
    updatePinButton();
    $('#verLine').textContent = appVersion();
  }

  function appVersion() {
    try {
      const v = Bridge && Bridge.getVersion ? Bridge.getVersion() : '';
      return v ? 'v' + v : '';
    } catch (e) {
      return '';
    }
  }

  function setBars() {
    if (!Bridge || !Bridge.setBars) return;
    const th = THEME_MAP[state.prefs.theme] || THEMES[0];
    const b = state.prefs.tab === 'tasks' ? (BARS[state.prefs.view] || BARS.list) : [th.bar, th.dark];
    try {
      Bridge.setBars(b[0], b[1]);
    } catch (e) {
      return;
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', b[0]);
  }

  function applyPrefs() {
    const p = state.prefs;
    const font = FONTS.find(f => f.id === p.font) || FONTS[0];
    const root = document.documentElement;
    root.style.setProperty('--note-font', font.css);
    root.style.setProperty('--note-size', p.size + 'px');
    root.setAttribute('data-theme', p.theme);
    $('#fontSelect').value = p.font;
    $('#sizeRange').value = p.size;
    $('#sizeVal').textContent = p.size + 'px';
    $$('.theme-btn').forEach(b => b.classList.toggle('active', b.dataset.themeId === p.theme));
    $('#pdfPlainToggle').setAttribute('aria-pressed', String(p.pdfPlain));
    $('#pdfPlainIcon').textContent = p.pdfPlain ? '▣' : '▢';
    setKeyboard(p.keyboard, true);
    setBars();
  }

  function applyView() {
    const v = state.prefs.view;
    VIEWS.forEach(m => document.body.classList.toggle('mode-' + m, m === v));
    const app = $('#app');
    VIEWS.forEach(m => app.classList.toggle('mode-' + m, m === v));
    $$('#modeSwitch button').forEach(b => b.classList.toggle('active', b.dataset.mode === v));
    setBars();
  }

  function setTab(tab, focusAdd) {
    if (!TABS.includes(tab)) return;
    state.prefs.tab = tab;
    document.body.classList.toggle('tab-notes', tab === 'notes');
    document.body.classList.toggle('tab-tasks', tab === 'tasks');
    $('#notesView').hidden = tab !== 'notes';
    $('#tasksView').hidden = tab !== 'tasks';
    $$('#tabbar button').forEach(b => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (tab !== 'notes') document.body.classList.remove('vkbd-open');
    else if (state.prefs.keyboard) document.body.classList.add('vkbd-open');
    setBars();
    saveSoon();
    if (focusAdd && tab === 'tasks') setTimeout(() => $('#input').focus(), 60);
  }

  function activeNote() {
    return state.notes.find(n => n.id === state.activeId) || null;
  }

  function noteLabel(n) {
    if (n.title.trim()) return n.title.trim();
    const first = n.body.split('\n').find(l => l.trim());
    return first ? first.trim().slice(0, 40) : T('untitled');
  }

  function ensureNote() {
    if (!state.notes.length) {
      const n = makeNote('', '');
      state.notes.push(n);
      state.activeId = n.id;
    }
    if (!activeNote()) state.activeId = state.notes[0].id;
  }

  function showNote() {
    const n = activeNote();
    $('#title').value = n ? n.title : '';
    $('#body').value = n ? n.body : '';
    updateWordCount();
    updatePinButton();
    renderNotesList();
  }

  function openNote(id) {
    if (!state.notes.some(n => n.id === id)) return;
    state.activeId = id;
    showNote();
    saveSoon();
  }

  function newNote() {
    const cur = activeNote();
    if (cur && !cur.title.trim() && !cur.body.trim()) {
      showNote();
      return cur;
    }
    const n = makeNote('', '');
    state.notes.unshift(n);
    state.activeId = n.id;
    showNote();
    saveSoon();
    return n;
  }

  async function deleteNote() {
    const n = activeNote();
    if (!n) return;
    const ok = await askConfirm(T('confirm_delete_note'), T('confirm_ok'));
    if (!ok) return;
    state.notes = state.notes.filter(x => x.id !== n.id);
    state.activeId = null;
    ensureNote();
    showNote();
    saveSoon();
  }

  function renderNotesList() {
    const box = $('#notesList');
    box.innerHTML = '';
    const q = noteQuery.trim().toLowerCase();
    const list = state.notes
      .filter(n => !q || (n.title + '\n' + n.body).toLowerCase().includes(q))
      .sort((a, b) => b.updated - a.updated);
    if (!list.length) {
      const m = document.createElement('div');
      m.className = 'empty-msg';
      m.textContent = q ? T('no_results') : T('no_notes');
      box.appendChild(m);
      return;
    }
    list.forEach(n => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'note-item' + (n.id === state.activeId ? ' active' : '');
      const head = document.createElement('div');
      head.className = 'ni-head';
      const t = document.createElement('span');
      t.className = 'ni-title';
      t.textContent = noteLabel(n);
      t.dir = 'auto';
      head.appendChild(t);
      if (n.pinned) {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('class', 'ni-pin');
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', 'M6 3h12v18l-6-4-6 4Z');
        svg.appendChild(path);
        head.appendChild(svg);
      }
      b.appendChild(head);
      const prev = n.body.replace(/\s+/g, ' ').trim().slice(0, 80);
      if (prev) {
        const p = document.createElement('div');
        p.className = 'ni-prev';
        p.textContent = prev;
        p.dir = 'auto';
        b.appendChild(p);
      }
      const d = document.createElement('div');
      d.className = 'ni-date';
      d.textContent = fmtShort(n.updated);
      b.appendChild(d);
      b.addEventListener('click', () => {
        openNote(n.id);
        setTab('notes');
        closeDrawer();
      });
      box.appendChild(b);
    });
  }

  function updateWordCount() {
    const n = activeNote();
    const text = n ? (n.body || '').trim() : '';
    const words = text ? text.split(/\s+/).length : 0;
    $('#wordCount').textContent = T('words', { n: words });
  }

  function updatePinButton() {
    const n = activeNote();
    const on = !!(n && n.pinned);
    const btn = $('#toolPin');
    btn.setAttribute('aria-pressed', String(on));
    const label = T(on ? 'tool_unpin' : 'tool_pin');
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }

  function togglePin() {
    const n = activeNote();
    if (!n) return;
    const on = !n.pinned;
    state.notes.forEach(x => { x.pinned = false; });
    n.pinned = on;
    updatePinButton();
    renderNotesList();
    persistNow();
    toast(T(on ? 'toast_pinned' : 'toast_unpinned'));
  }

  function linesToTasks() {
    const n = activeNote();
    if (!n) return;
    const existing = new Set(state.tasks.map(t => t.text.trim().toLowerCase()));
    const fresh = [];
    n.body.split('\n').forEach(line => {
      const text = line.replace(/^\s*(?:[-*•]|\[[ xX]?\])?\s*/, '').trim();
      if (!text || text.length > 200) return;
      const key = text.toLowerCase();
      if (existing.has(key)) return;
      existing.add(key);
      fresh.push(makeTask(text));
    });
    const picked = fresh.slice(0, 50);
    if (!picked.length) {
      toast(T('toast_nothing'));
      return;
    }
    state.tasks = picked.concat(state.tasks);
    renderTasks();
    persistNow();
    toast(T('toast_tasks_added', { n: picked.length }));
  }

  function renderTasks() {
    const list = $('#list');
    list.innerHTML = '';
    const total = state.tasks.length;
    const done = state.tasks.filter(t => t.done).length;
    const active = total - done;
    const shown = state.tasks.filter(t => taskFilter === 'all' ? true : taskFilter === 'active' ? !t.done : t.done);
    if (!shown.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = T(!total ? 'empty_none' : taskFilter === 'active' ? 'empty_active' : 'empty_done');
      list.appendChild(li);
    }
    shown.forEach(t => list.appendChild(taskNode(t)));
    $('#left').textContent = I.left(active);
    $('#bar').style.width = (total ? Math.round(done / total * 100) : 0) + '%';
    $('#clear').disabled = done === 0;
    $('#year').textContent = new Date().getFullYear();
    const badge = $('#taskBadge');
    badge.hidden = active === 0;
    badge.textContent = active > 99 ? '99+' : String(active);
  }

  function svgIcon(path) {
    return '<svg viewBox="0 0 24 24">' + path + '</svg>';
  }

  function taskNode(t) {
    const li = document.createElement('li');
    li.className = 'item' + (t.done ? ' done' : '');
    li.dataset.id = t.id;

    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'check';
    check.title = T(t.done ? 'mark_active' : 'mark_done');
    check.setAttribute('aria-label', check.title);
    check.innerHTML = svgIcon('<polyline points="20 6 9 17 4 12"/>');
    check.addEventListener('click', () => toggleTask(t.id));
    li.appendChild(check);

    if (editingTask === t.id) {
      const inp = document.createElement('input');
      inp.className = 'edit-input';
      inp.value = t.text;
      inp.maxLength = 200;
      inp.dir = 'auto';
      const commit = save => {
        if (editingTask !== t.id) return;
        editingTask = null;
        const v = inp.value.trim();
        if (save && v) {
          t.text = v;
          persistNow();
        }
        renderTasks();
      };
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') commit(true);
        else if (e.key === 'Escape') commit(false);
      });
      inp.addEventListener('blur', () => commit(true));
      li.appendChild(inp);
      setTimeout(() => { inp.focus(); inp.select(); }, 0);
    } else {
      const span = document.createElement('span');
      span.className = 'text';
      span.textContent = t.text;
      span.dir = 'auto';
      span.addEventListener('dblclick', () => startEdit(t.id));
      li.appendChild(span);
    }

    const actions = document.createElement('div');
    actions.className = 'actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'icon';
    edit.title = T('task_edit');
    edit.setAttribute('aria-label', edit.title);
    edit.innerHTML = svgIcon('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>');
    edit.addEventListener('click', () => startEdit(t.id));
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'icon del';
    del.title = T('task_delete');
    del.setAttribute('aria-label', del.title);
    del.innerHTML = svgIcon('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>');
    del.addEventListener('click', () => deleteTask(t.id));
    actions.appendChild(edit);
    actions.appendChild(del);
    li.appendChild(actions);
    return li;
  }

  function addTask(text) {
    const v = text.trim();
    if (!v) return;
    const t = makeTask(v);
    state.tasks.unshift(t);
    if (taskFilter === 'completed') {
      taskFilter = 'all';
      syncFilterButtons();
    }
    renderTasks();
    const el = $('#list [data-id="' + t.id + '"]');
    if (el) el.classList.add('new');
    persistNow();
  }

  function toggleTask(id) {
    const t = state.tasks.find(x => x.id === id);
    if (!t) return;
    t.done = !t.done;
    renderTasks();
    persistNow();
  }

  function deleteTask(id) {
    state.tasks = state.tasks.filter(x => x.id !== id);
    renderTasks();
    persistNow();
  }

  function startEdit(id) {
    editingTask = id;
    renderTasks();
  }

  function syncFilterButtons() {
    $$('#filters .filter').forEach(b => b.classList.toggle('active', b.dataset.filter === taskFilter));
  }

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
  }

  function askConfirm(text, okLabel) {
    return new Promise(resolve => {
      modalResolve = resolve;
      $('#modalText').textContent = text;
      $('#modalOk').textContent = okLabel;
      $('#modal').hidden = false;
    });
  }

  function closeModal(result) {
    $('#modal').hidden = true;
    const r = modalResolve;
    modalResolve = null;
    if (r) r(result);
  }

  function openSheet(title, actions) {
    $('#sheetTitle').textContent = title;
    const box = $('#sheetActions');
    box.innerHTML = '';
    actions.forEach(a => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn' + (a.primary ? ' primary' : '');
      b.textContent = a.label;
      b.addEventListener('click', () => {
        closeSheet();
        a.run();
      });
      box.appendChild(b);
    });
    $('#sheet').hidden = false;
  }

  function closeSheet() {
    $('#sheet').hidden = true;
  }

  function openDrawer() {
    drawerOpen = true;
    document.body.classList.add('drawer-open');
    renderNotesList();
  }

  function closeDrawer() {
    drawerOpen = false;
    document.body.classList.remove('drawer-open');
  }

  function makeKey(label, opt) {
    const k = document.createElement('button');
    k.type = 'button';
    k.className = 'vkbd-key' + (opt.cls ? ' ' + opt.cls : '');
    k.textContent = label;
    if (opt.ch !== undefined) k.dataset.ch = opt.ch;
    if (opt.act) k.dataset.act = opt.act;
    return k;
  }

  function buildKeyboard() {
    const box = $('#vkbdInner');
    box.innerHTML = '';
    const rows = kbMode === 'en' ? KB_EN : kbMode === 'num' ? KB_NUM : KB_ROWS;
    rows.forEach((row, ri) => {
      const r = document.createElement('div');
      r.className = 'vkbd-row';
      if (kbMode === 'en' && ri === 2) r.appendChild(makeKey('⇧', { act: 'shift', cls: 'ctl' + (kbShift ? ' on' : '') }));
      row.forEach(ch => {
        const out = kbMode === 'en' && kbShift ? ch.toUpperCase() : ch;
        const cls = (kbMode !== 'num' && ri === 3 ? 'small ' : '') + (kbMode === 'en' ? 'lat' : '');
        r.appendChild(makeKey(out, { ch: out, cls: cls.trim() }));
      });
      box.appendChild(r);
    });
    const last = document.createElement('div');
    last.className = 'vkbd-row';
    last.appendChild(makeKey(kbMode === 'num' ? 'ع' : '123', { act: 'num', cls: 'ctl' }));
    last.appendChild(makeKey(kbMode === 'en' ? 'ع' : 'EN', { act: 'lang', cls: 'ctl' }));
    last.appendChild(makeKey(T('kb_space'), { ch: ' ', cls: 'space' }));
    last.appendChild(makeKey('↵', { act: 'enter', cls: 'ctl' }));
    last.appendChild(makeKey('⌫', { act: 'back', cls: 'back' }));
    last.appendChild(makeKey(T('kb_done'), { act: 'hide', cls: 'done' }));
    box.appendChild(last);
  }

  function insertAtCursor(field, text) {
    const s = field.selectionStart == null ? field.value.length : field.selectionStart;
    const e = field.selectionEnd == null ? s : field.selectionEnd;
    field.value = field.value.slice(0, s) + text + field.value.slice(e);
    const pos = s + text.length;
    field.setSelectionRange(pos, pos);
  }

  function backspace(field) {
    const s = field.selectionStart == null ? field.value.length : field.selectionStart;
    const e = field.selectionEnd == null ? s : field.selectionEnd;
    if (s !== e) {
      field.value = field.value.slice(0, s) + field.value.slice(e);
      field.setSelectionRange(s, s);
    } else if (s > 0) {
      const chars = Array.from(field.value.slice(0, s));
      chars.pop();
      const head = chars.join('');
      field.value = head + field.value.slice(s);
      field.setSelectionRange(head.length, head.length);
    }
  }

  function onKey(btn) {
    const act = btn.dataset.act;
    if (act === 'hide') {
      setKeyboard(false);
      state.prefs.keyboard = false;
      saveSoon();
      return;
    }
    if (act === 'num') {
      kbMode = kbMode === 'num' ? kbLetters : 'num';
      buildKeyboard();
      return;
    }
    if (act === 'lang') {
      kbLetters = kbLetters === 'ar' ? 'en' : 'ar';
      kbMode = kbLetters;
      kbShift = false;
      buildKeyboard();
      return;
    }
    if (act === 'shift') {
      kbShift = !kbShift;
      buildKeyboard();
      return;
    }
    const field = lastField && document.body.contains(lastField) ? lastField : $('#body');
    if (act === 'back') {
      backspace(field);
    } else if (act === 'enter') {
      if (field.id === 'title') {
        lastField = $('#body');
        lastField.focus({ preventScroll: true });
        return;
      }
      insertAtCursor(field, '\n');
    } else {
      insertAtCursor(field, btn.dataset.ch);
      if (kbShift) {
        kbShift = false;
        buildKeyboard();
      }
    }
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.focus({ preventScroll: true });
  }

  function setKeyboard(on, silent) {
    state.prefs.keyboard = on;
    const kb = $('#vkbd');
    kb.classList.toggle('show', on);
    kb.setAttribute('aria-hidden', String(!on));
    $('#vkbdToggle').setAttribute('aria-pressed', String(on));
    $('#vkbdToggleSub').textContent = T(on ? 'kb_hide' : 'kb_show');
    const inNotes = state.prefs.tab === 'notes';
    document.body.classList.toggle('vkbd-open', on && inNotes);
    ['#title', '#body'].forEach(sel => {
      if (on) $(sel).setAttribute('inputmode', 'none');
      else $(sel).removeAttribute('inputmode');
    });
    if (on) {
      requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--vkbd-h', kb.offsetHeight + 'px');
      });
    }
    if (!silent) saveSoon();
  }

  function pdfColors() {
    if (state.prefs.pdfPlain) return { paper: '#FFFFFF', ink: '#1A1A1A', soft: '#6B6B6B', accent: '#333333' };
    return (THEME_MAP[state.prefs.theme] || THEMES[0]).pdf;
  }

  function notePayload(n) {
    const title = n.title.trim();
    const arabic = ARABIC_RE.test(n.title + n.body);
    let font = state.prefs.font;
    if (arabic && BLACKLETTER.includes(font)) font = 'amiri';
    return {
      kind: 'note',
      title: title,
      body: n.body,
      fileName: title || noteLabel(n),
      font: font,
      colors: pdfColors(),
      plain: state.prefs.pdfPlain,
      rtl: I.dir() === 'rtl',
      bodySize: clamp(Math.round(state.prefs.size * 0.5), 12, 20),
      brand: 'NOTE88',
      copyright: 'NOTE88 · ' + T('copyright'),
      date: fmtLong(n.updated)
    };
  }

  function tasksPayload() {
    const total = state.tasks.length;
    const done = state.tasks.filter(t => t.done).length;
    const arabic = state.tasks.some(t => ARABIC_RE.test(t.text)) || I.get() === 'ar';
    return {
      kind: 'tasks',
      title: T('pdf_tasks_title'),
      summary: T('pdf_tasks_summary', { done: done, total: total }),
      items: state.tasks.map(t => ({ text: t.text, done: t.done })),
      fileName: T('pdf_tasks_title'),
      font: arabic ? 'amiri' : 'fell',
      colors: pdfColors(),
      plain: state.prefs.pdfPlain,
      rtl: I.dir() === 'rtl',
      brand: 'NOTE88',
      copyright: 'NOTE88 · ' + T('copyright'),
      date: fmtLong(Date.now())
    };
  }

  function exportPdf(payload, mode) {
    persistNow();
    if (Bridge && Bridge.exportPdf) {
      Bridge.exportPdf(JSON.stringify(payload), mode);
      return;
    }
    printFallback(payload);
  }

  function printFallback(p) {
    const box = $('#printSheet');
    box.innerHTML = '';
    box.dir = p.rtl ? 'rtl' : 'ltr';
    const h = document.createElement('h1');
    h.textContent = p.title || '';
    box.appendChild(h);
    if (p.kind === 'tasks') {
      const ul = document.createElement('ul');
      p.items.forEach(it => {
        const li = document.createElement('li');
        li.textContent = (it.done ? '☑ ' : '☐ ') + it.text;
        if (it.done) li.className = 'done';
        ul.appendChild(li);
      });
      box.appendChild(ul);
    } else {
      const pre = document.createElement('pre');
      pre.textContent = p.body;
      box.appendChild(pre);
    }
    const foot = document.createElement('div');
    foot.className = 'pfoot';
    const left = document.createElement('span');
    left.textContent = p.brand + ' · ' + (p.date || '');
    const right = document.createElement('span');
    right.textContent = p.copyright || '';
    foot.appendChild(left);
    foot.appendChild(right);
    box.appendChild(foot);
    window.print();
  }

  function shareNote() {
    const n = activeNote();
    if (!n) return;
    const text = (n.title.trim() ? n.title.trim() + '\n\n' : '') + n.body;
    if (Bridge && Bridge.shareText) {
      Bridge.shareText(noteLabel(n), text);
    } else if (navigator.share) {
      navigator.share({ title: noteLabel(n), text: text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  }

  function pdfSheet() {
    const n = activeNote();
    if (!n) return;
    const payload = notePayload(n);
    const actions = [{ label: T('sheet_pdf_save'), primary: true, run: () => exportPdf(payload, 'save') }];
    if (Bridge) actions.push({ label: T('sheet_pdf_share'), run: () => exportPdf(payload, 'share') });
    actions.push({ label: T('sheet_text_share'), run: shareNote });
    openSheet(T('tool_pdf'), actions);
  }

  function importNote(name, text) {
    const clean = String(text || '').replace(/\r\n/g, '\n');
    const lines = clean.split('\n');
    let title = String(name || '').replace(/\.[^.]+$/, '').trim();
    let body = clean;
    if (lines.length > 1 && lines[0].trim() && lines[0].trim().length <= 70 && !lines[1].trim()) {
      title = lines[0].trim();
      body = lines.slice(2).join('\n');
    }
    const n = makeNote(title, body);
    state.notes.unshift(n);
    state.activeId = n.id;
    setTab('notes');
    showNote();
    closeDrawer();
    persistNow();
    toast(T('toast_imported'));
  }

  function pickImport() {
    if (Bridge && Bridge.importText) {
      Bridge.importText();
    } else {
      $('#fileInput').click();
    }
  }

  function requestWidget(kind) {
    let ok = false;
    try {
      ok = Bridge && Bridge.requestWidget ? Bridge.requestWidget(kind) : false;
    } catch (e) {
      ok = false;
    }
    if (ok) toast(T('toast_widget_asked'));
    else toast(T('widget_manual'));
  }

  function handleRoute(route) {
    if (!route) return;
    if (route === 'tasks') setTab('tasks');
    else if (route === 'add_task') setTab('tasks', true);
    else if (route === 'notes') setTab('notes');
    else if (route === 'new_note') {
      setTab('notes');
      newNote();
      setTimeout(() => $('#title').focus(), 80);
    } else if (route.indexOf('note:') === 0) {
      const id = route.slice(5);
      if (state.notes.some(n => n.id === id)) {
        setTab('notes');
        openNote(id);
      } else {
        setTab('notes');
      }
    }
    closeDrawer();
  }

  function consumeRoute() {
    let r = '';
    try {
      r = Bridge && Bridge.consumeRoute ? Bridge.consumeRoute() : (new URLSearchParams(location.search).get('route') || '');
    } catch (e) {
      r = '';
    }
    handleRoute(r);
  }

  function downloadBlob(name, text, type) {
    const blob = new Blob([text], { type: type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function exportBackup() {
    persistNow();
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob('NOTE88-backup-' + stamp + '.json', JSON.stringify({ app: 'NOTE88', exported: Date.now(), data: state }), 'application/json');
    toast(T('toast_backup_ok'));
  }

  function importBackup(text) {
    let parsed = null;
    try {
      const raw = JSON.parse(text);
      parsed = normalize(raw && raw.app === 'NOTE88' && raw.data ? raw.data : null);
    } catch (e) {
      parsed = null;
    }
    if (!parsed || !parsed.notes.length) {
      toast(T('toast_backup_error'));
      return;
    }
    state = parsed;
    ensureNote();
    applyLang();
    applyPrefs();
    applyView();
    setTab(state.prefs.tab);
    showNote();
    renderTasks();
    persistNow();
    closeDrawer();
    toast(T('toast_backup_imported'));
  }

  let installPrompt = null;

  function setupWeb() {
    if (!IS_WEB) return;
    document.body.classList.add('is-web');
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    $('#iosHint').hidden = !(ios && !standalone);
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      installPrompt = e;
      $('#installBtn').hidden = false;
    });
    window.addEventListener('appinstalled', () => {
      installPrompt = null;
      $('#installBtn').hidden = true;
    });
    $('#installBtn').addEventListener('click', () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      installPrompt = null;
      $('#installBtn').hidden = true;
    });
    const isAndroid = /android/i.test(navigator.userAgent);
    let dismissed = false;
    try { dismissed = localStorage.getItem('note88_banner') === '1'; } catch (e) { dismissed = false; }
    $('#androidBanner').hidden = !(isAndroid && !standalone && !dismissed);
    $('#bannerClose').addEventListener('click', () => {
      $('#androidBanner').hidden = true;
      try { localStorage.setItem('note88_banner', '1'); } catch (e) { return; }
    });
    $('#backupExport').addEventListener('click', exportBackup);
    $('#backupImport').addEventListener('click', () => $('#backupInput').click());
    $('#backupInput').addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => importBackup(String(reader.result || ''));
      reader.onerror = () => toast(T('toast_backup_error'));
      reader.readAsText(f);
      e.target.value = '';
    });
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(() => null);
    }
  }

  function firstRun() {
    const welcome = makeNote(T('welcome_title'), T('welcome_body'));
    state.notes = [welcome];
    state.activeId = welcome.id;
    state.tasks = [makeTask(T('welcome_task_2')), makeTask(T('welcome_task_1'))];
  }

  function bind() {
    $('#hamburger').addEventListener('click', () => (drawerOpen ? closeDrawer() : openDrawer()));
    $('#overlay').addEventListener('click', closeDrawer);

    $$('#tabbar button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));

    $('#title').addEventListener('input', e => {
      const n = activeNote();
      if (!n) return;
      n.title = e.target.value;
      n.updated = Date.now();
      saveSoon();
    });
    $('#body').addEventListener('input', e => {
      const n = activeNote();
      if (!n) return;
      n.body = e.target.value;
      n.updated = Date.now();
      updateWordCount();
      saveSoon();
    });
    ['#title', '#body'].forEach(sel => $(sel).addEventListener('focus', e => { lastField = e.target; }));

    $('#toolPin').addEventListener('click', togglePin);
    $('#toolTasks').addEventListener('click', linesToTasks);
    $('#toolShare').addEventListener('click', shareNote);
    $('#toolPdf').addEventListener('click', pdfSheet);

    $('#newNote').addEventListener('click', () => {
      setTab('notes');
      newNote();
      closeDrawer();
      setTimeout(() => $('#title').focus(), 320);
    });
    $('#delNote').addEventListener('click', deleteNote);
    $('#noteSearch').addEventListener('input', e => {
      noteQuery = e.target.value;
      renderNotesList();
    });

    $('#langSelect').addEventListener('change', e => {
      state.prefs.lang = e.target.value;
      applyLang();
      applyPrefs();
      persistNow();
    });
    $('#fontSelect').addEventListener('change', e => {
      state.prefs.font = e.target.value;
      applyPrefs();
      saveSoon();
    });
    $('#sizeRange').addEventListener('input', e => {
      state.prefs.size = clamp(Number(e.target.value) || 28, 18, 60);
      applyPrefs();
      saveSoon();
    });
    buildThemes();
    $('#vkbdToggle').addEventListener('click', () => setKeyboard(!state.prefs.keyboard));
    $('#pdfPlainToggle').addEventListener('click', () => {
      state.prefs.pdfPlain = !state.prefs.pdfPlain;
      applyPrefs();
      saveSoon();
    });

    const supported = (() => {
      try {
        return !!(Bridge && Bridge.widgetsSupported && Bridge.widgetsSupported());
      } catch (e) {
        return false;
      }
    })();
    $('#addWidgetList').addEventListener('click', () => requestWidget('list'));
    $('#addWidgetSticky').addEventListener('click', () => requestWidget('sticky'));
    $('#addWidgetCard').addEventListener('click', () => requestWidget('card'));
    $('#addWidgetNote').addEventListener('click', () => requestWidget('note'));
    $('#widgetsSection').hidden = !Bridge;
    $('#widgetHint').hidden = supported;

    $('#importBtn').addEventListener('click', pickImport);
    $('#exportTasksBtn').addEventListener('click', () => {
      closeDrawer();
      if (!state.tasks.length) {
        toast(T('toast_nothing'));
        return;
      }
      const payload = tasksPayload();
      const actions = [{ label: T('sheet_pdf_save'), primary: true, run: () => exportPdf(payload, 'save') }];
      if (Bridge) actions.push({ label: T('sheet_pdf_share'), run: () => exportPdf(payload, 'share') });
      openSheet(T('export_tasks_pdf'), actions);
    });
    $('#fileInput').addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => importNote(f.name, String(reader.result || ''));
      reader.onerror = () => toast(T('toast_import_error'));
      reader.readAsText(f);
      e.target.value = '';
    });

    $('#vkbdInner').addEventListener('mousedown', e => e.preventDefault());
    $('#vkbdInner').addEventListener('pointerdown', e => e.preventDefault());
    $('#vkbdInner').addEventListener('click', e => {
      const b = e.target.closest('.vkbd-key');
      if (b) onKey(b);
    });

    $('#addForm').addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('#input');
      addTask(inp.value);
      inp.value = '';
      inp.focus();
    });
    $$('#modeSwitch button').forEach(b => b.addEventListener('click', () => {
      state.prefs.view = b.dataset.mode;
      applyView();
      saveSoon();
    }));
    $$('#filters .filter').forEach(b => b.addEventListener('click', () => {
      taskFilter = b.dataset.filter;
      syncFilterButtons();
      renderTasks();
    }));
    $('#clear').addEventListener('click', () => {
      state.tasks = state.tasks.filter(t => !t.done);
      renderTasks();
      persistNow();
    });

    $('#sheetCancel').addEventListener('click', closeSheet);
    $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
    $('#modalOk').addEventListener('click', () => closeModal(true));
    $('#modalCancel').addEventListener('click', () => closeModal(false));

    document.addEventListener('focusin', e => {
      if (e.target.matches && e.target.matches('input,textarea') && e.target.type !== 'range') document.body.classList.add('typing');
    });
    document.addEventListener('focusout', () => {
      setTimeout(() => {
        const a = document.activeElement;
        if (!(a && a.matches && a.matches('input,textarea') && a.type !== 'range')) document.body.classList.remove('typing');
      }, 80);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') back();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) persistNow(); });
    window.addEventListener('pagehide', persistNow);
  }

  function back() {
    if (!$('#sheet').hidden) { closeSheet(); return true; }
    if (!$('#modal').hidden) { closeModal(false); return true; }
    if (drawerOpen) { closeDrawer(); return true; }
    if (state.prefs.tab === 'tasks') { setTab('notes'); return true; }
    return false;
  }

  function reload() {
    if (saveTimer) persistNow();
    const fresh = readStored();
    if (!fresh) return;
    if (JSON.stringify(fresh.tasks) !== JSON.stringify(state.tasks)) {
      state.tasks = fresh.tasks;
      editingTask = null;
      renderTasks();
    }
  }

  window.n88 = {
    reload: reload,
    route: consumeRoute,
    back: back,
    flush: persistNow,
    onImport: importNote,
    onNative: ev => {
      if (ev === 'pdf-saved') toast(T('toast_pdf_saved'));
      else if (ev === 'pdf-error') toast(T('toast_pdf_error'));
      else if (ev === 'import-error') toast(T('toast_import_error'));
    }
  };

  function init() {
    const stored = readStored();
    const fresh = !stored;
    if (stored) state = stored;
    I.set(resolveLang());
    if (fresh) firstRun();
    ensureNote();
    buildSelects();
    bind();
    setupWeb();
    applyLang();
    applyPrefs();
    applyView();
    setTab(state.prefs.tab);
    showNote();
    syncFilterButtons();
    renderTasks();
    if (fresh) persistNow();
    consumeRoute();
  }

  init();
})();
