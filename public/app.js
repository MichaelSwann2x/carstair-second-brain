(function () {
  const STORAGE_KEY = 'carstair_v1';
  const AUTH_KEY = 'carstair_auth';

  let state = {
    user: null,
    items: [],
    currentView: 'notes',
    currentId: null
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) state.items = JSON.parse(raw).items || [];
    } catch (e) {}
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: state.items, updated: Date.now() }));
  }

  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    return h.toString(16);
  }

  function initAuth() {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored) {
      try {
        state.user = JSON.parse(stored);
        showMain();
        return;
      } catch (e) {}
    }
    $('#auth').classList.remove('hidden');
    $('#main').classList.add('hidden');
  }

  function showMain() {
    $('#auth').classList.add('hidden');
    $('#main').classList.remove('hidden');
    renderList();
  }

  $('#login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#email').value.trim().toLowerCase();
    const password = $('#password').value;
    if (!email || !password) return;

    const existing = localStorage.getItem(AUTH_KEY);
    if (existing) {
      const u = JSON.parse(existing);
      if (u.email === email && u.pass === hash(password)) {
        state.user = u;
        showMain();
        return;
      }
      alert('Wrong credentials');
      return;
    }
    const user = { email, pass: hash(password), created: Date.now() };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    state.user = user;
    showMain();
  });

  $('#logout').addEventListener('click', () => {
    state.user = null;
    localStorage.removeItem(AUTH_KEY);
    location.reload();
  });

  function renderList() {
    const list = $('#item-list');
    list.innerHTML = '';
    const q = ($('#search').value || '').toLowerCase();
    const filtered = state.items
      .filter(i => i.type === state.currentView)
      .filter(i => !q || i.title.toLowerCase().includes(q) || (i.body || '').toLowerCase().includes(q) || (i.tags || []).join(' ').toLowerCase().includes(q))
      .sort((a, b) => b.updated - a.updated);

    filtered.forEach(item => {
      const li = document.createElement('li');
      li.dataset.id = item.id;
      if (item.id === state.currentId) li.classList.add('active');
      li.innerHTML = `<div>${escapeHtml(item.title || 'Untitled')}</div><div class="meta">${new Date(item.updated).toLocaleDateString()} · ${(item.tags || []).slice(0,3).join(', ')}</div>`;
      li.addEventListener('click', () => selectItem(item.id));
      list.appendChild(li);
    });
  }

  function selectItem(id) {
    state.currentId = id;
    const item = state.items.find(i => i.id === id);
    if (!item) return;
    $('#item-title').value = item.title || '';
    $('#item-body').value = item.body || '';
    $('#item-tags').value = (item.tags || []).join(', ');
    renderList();
  }

  function newItem() {
    const id = 'id_' + Date.now().toString(36);
    const item = {
      id,
      type: state.currentView,
      title: '',
      body: '',
      tags: [],
      created: Date.now(),
      updated: Date.now()
    };
    state.items.push(item);
    state.currentId = id;
    save();
    selectItem(id);
    renderList();
    $('#item-title').focus();
  }

  function saveItem() {
    if (!state.currentId) return;
    const item = state.items.find(i => i.id === state.currentId);
    if (!item) return;
    item.title = $('#item-title').value.trim() || 'Untitled';
    item.body = $('#item-body').value;
    item.tags = ($('#item-tags').value || '').split(',').map(t => t.trim()).filter(Boolean);
    item.updated = Date.now();
    save();
    renderList();
  }

  function deleteItem() {
    if (!state.currentId || !confirm('Delete this item?')) return;
    state.items = state.items.filter(i => i.id !== state.currentId);
    state.currentId = null;
    $('#item-title').value = '';
    $('#item-body').value = '';
    $('#item-tags').value = '';
    save();
    renderList();
  }

  $$('nav button').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('nav button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentView = btn.dataset.view;
      state.currentId = null;
      $('#item-title').value = '';
      $('#item-body').value = '';
      $('#item-tags').value = '';
      renderList();
    });
  });

  $('#new-item').addEventListener('click', newItem);
  $('#save-item').addEventListener('click', saveItem);
  $('#delete-item').addEventListener('click', deleteItem);
  $('#search').addEventListener('input', renderList);

  $('#export-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ items: state.items, exported: Date.now() }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'carstair-export.json';
    a.click();
  });

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  load();
  initAuth();
})();