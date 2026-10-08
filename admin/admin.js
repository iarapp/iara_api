'use strict';

const TOKEN_KEY = 'iara-admin-token';

const RESOURCES = {
  news: {
    label: 'Notícias',
    newTitle: 'Nova notícia',
    editTitle: 'Editar notícia',
    empty: 'Nenhuma notícia cadastrada.',
    article: 'a notícia',
    path: '/news',
    columns: [['title', 'Título'], ['category', 'Categoria'], ['publishedAt', 'Publicação', 'datetime']],
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true },
      { name: 'summary', label: 'Resumo', type: 'textarea', required: true },
      { name: 'category', label: 'Categoria', type: 'text', required: true },
      { name: 'publishedAt', label: 'Data de publicação', type: 'datetime', required: true },
      { name: 'image', label: 'URL da imagem', type: 'url' },
    ],
  },
  members: {
    label: 'Membros',
    newTitle: 'Novo membro',
    editTitle: 'Editar membro',
    empty: 'Nenhum membro cadastrado.',
    article: 'o membro',
    path: '/members',
    columns: [['name', 'Nome'], ['academicLevel', 'Nível acadêmico']],
    fields: [
      { name: 'name', label: 'Nome', type: 'text', required: true },
      { name: 'academicLevel', label: 'Nível acadêmico', type: 'choice', options: ['Graduação', 'Mestrado', 'Doutorado'] },
      { name: 'entryYear', label: 'Ano de entrada', type: 'number' },
      { name: 'linkedin', label: 'LinkedIn', type: 'url' },
      { name: 'lattes', label: 'Currículo Lattes', type: 'url' },
      {
        name: 'researchesId', label: 'Linhas de pesquisa', type: 'multiselect', source: 'researches',
        hint: 'Na edição, deixe sem seleção para manter as pesquisas atuais; selecionar substitui a lista.',
      },
    ],
  },
  coordinators: {
    label: 'Coordenação',
    newTitle: 'Novo coordenador',
    editTitle: 'Editar coordenador',
    empty: 'Nenhum coordenador cadastrado.',
    article: 'o coordenador',
    path: '/coordinators',
    columns: [['memberId', 'Membro', 'members'], ['position', 'Cargo']],
    fields: [
      { name: 'memberId', label: 'Membro', type: 'select', source: 'members', required: true },
      { name: 'position', label: 'Cargo', type: 'text', required: true },
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
    ],
  },
  projects: {
    label: 'Projetos',
    newTitle: 'Novo projeto',
    editTitle: 'Editar projeto',
    empty: 'Nenhum projeto cadastrado.',
    article: 'o projeto',
    path: '/projects',
    deletePath: (id) => `/projects/${id}/delete`,
    columns: [['title', 'Título'], ['year', 'Ano'], ['researchId', 'Pesquisa', 'researches'], ['featured', 'Destaque', 'boolean']],
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true },
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
      { name: 'year', label: 'Ano', type: 'number', required: true },
      { name: 'researchId', label: 'Pesquisa', type: 'select', source: 'researches', required: true },
      { name: 'repository', label: 'Repositório', type: 'url' },
      { name: 'featured', label: 'Projeto em destaque', type: 'checkbox' },
      {
        name: 'membersId', label: 'Membros do projeto', type: 'multiselect', source: 'members',
        hint: 'Na edição, deixe sem seleção para manter os membros atuais; selecionar substitui a lista.',
      },
    ],
  },
  researches: {
    label: 'Pesquisas',
    newTitle: 'Nova pesquisa',
    editTitle: 'Editar pesquisa',
    empty: 'Nenhuma pesquisa cadastrada.',
    article: 'a pesquisa',
    path: '/researches',
    updateMethod: 'PUT',
    columns: [['title', 'Título']],
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true },
    ],
  },
};

const LOOKUP_LABEL = { members: 'name', researches: 'title' };

const $ = (id) => document.getElementById(id);

const state = {
  resource: 'news',
  items: [],
  lookups: {},
  editing: null,
};

/* ---------- sessão ---------- */

function getToken() {
  try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
}

function setToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch { /* armazenamento indisponível: a sessão dura só até recarregar */ }
}

function showLogin(message) {
  setToken(null);
  $('app-view').hidden = true;
  $('login-view').hidden = false;
  showError('login-error', message);
  $('login-form').elements.username.focus();
}

function showApp() {
  $('login-view').hidden = true;
  $('app-view').hidden = false;
  openResource(state.resource);
}

/* ---------- HTTP ---------- */

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError('Não foi possível falar com a API. Verifique se ela está rodando.', 0);
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }

  if (res.status === 401 && path !== '/auth/login') {
    showLogin('Sua sessão expirou. Entre novamente.');
    throw new ApiError('Sessão expirada', 401);
  }
  if (res.status === 429) {
    throw new ApiError('Muitas tentativas. Aguarde um minuto e tente de novo.', 429);
  }
  if (!res.ok) {
    const m = data && data.message;
    throw new ApiError(Array.isArray(m) ? m.join('\n') : (m || `Erro HTTP ${res.status}`), res.status);
  }
  return data;
}

/* ---------- utilidades de interface ---------- */

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => {
    if (v === undefined || v === null || v === false) return;
    if (k === 'text') node.textContent = v;
    else if (k in node) node[k] = v;
    else node.setAttribute(k, v === true ? '' : v);
  });
  children.forEach((c) => node.append(c));
  return node;
}

function showError(id, message) {
  const box = $(id);
  box.textContent = message || '';
  box.hidden = !message;
}

let toastTimer;
function toast(message) {
  const box = $('toast');
  box.textContent = message;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, 3000);
}

function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function display(value, kind) {
  if (value === null || value === undefined || value === '') return '—';
  if (kind === 'datetime') return new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  if (kind === 'boolean') return value ? 'Sim' : 'Não';
  if (kind && state.lookups[kind]) {
    const found = state.lookups[kind].find((item) => item.id === value);
    return found ? found[LOOKUP_LABEL[kind]] : `#${value}`;
  }
  return String(value);
}

/* ---------- listagem ---------- */

async function loadLookups(config) {
  const sources = new Set(
    [...config.columns.map((c) => c[2]), ...config.fields.map((f) => f.source)]
      .filter((s) => s && LOOKUP_LABEL[s]),
  );
  await Promise.all([...sources].map(async (source) => {
    state.lookups[source] = await api(RESOURCES[source].path);
  }));
}

async function openResource(key) {
  state.resource = key;
  const config = RESOURCES[key];

  document.querySelectorAll('#tabs button').forEach((b) => {
    if (b.dataset.resource === key) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  $('form-view').hidden = true;
  $('list-view').hidden = false;
  $('list-title').textContent = config.label;
  $('list-status').textContent = 'Carregando…';
  $('table').tBodies[0].replaceChildren();

  try {
    const [items] = await Promise.all([api(config.path), loadLookups(config)]);
    if (state.resource !== key) return;
    state.items = items;
    renderTable(config);
  } catch (err) {
    if (err.status !== 401) $('list-status').textContent = err.message;
  }
}

function renderTable(config) {
  const table = $('table');
  table.tHead.replaceChildren(el('tr', {}, [
    ...config.columns.map(([, label]) => el('th', { text: label })),
    el('th', { text: '' }),
  ]));

  $('list-status').textContent = state.items.length
    ? `${state.items.length} registro(s)`
    : config.empty;

  table.tBodies[0].replaceChildren(...state.items.map((item) => el('tr', {}, [
    ...config.columns.map(([name, , kind]) => el('td', { text: display(item[name], kind) })),
    el('td', { class: 'row-actions' }, [
      el('button', { type: 'button', class: 'ghost', text: 'Editar', onclick: () => openForm(item) }),
      el('button', { type: 'button', class: 'danger', text: 'Excluir', onclick: () => removeItem(item) }),
    ]),
  ])));
}

/* ---------- formulário ---------- */

function countLabel(n) {
  return n === 1 ? '1 selecionado' : `${n} selecionados`;
}

/* Lista de caixas de seleção numa área com rolagem, no lugar do <select multiple>. */
function buildMultiselect(field) {
  const options = state.lookups[field.source] || [];
  const titleId = `field-${field.name}`;
  const count = el('span', { class: 'multi-count', text: countLabel(0), 'aria-live': 'polite' });

  const update = () => {
    count.textContent = countLabel(box.querySelectorAll('input:checked').length);
  };

  const box = el('div', { class: 'multi', role: 'group', 'aria-labelledby': titleId },
    options.length
      ? options.map((opt) => el('label', { class: 'check' }, [
        el('input', { type: 'checkbox', name: field.name, value: String(opt.id), onchange: update }),
        opt[LOOKUP_LABEL[field.source]],
      ]))
      : [el('p', { class: 'multi-empty', text: 'Nenhum registro cadastrado.' })]);

  return el('div', { class: 'field' }, [
    el('div', { class: 'field-head' }, [el('span', { id: titleId, text: field.label }), count]),
    box,
    field.hint ? el('span', { class: 'hint', text: field.hint }) : '',
  ]);
}

function buildField(field, item) {
  if (field.type === 'multiselect') return buildMultiselect(field);

  const value = item ? item[field.name] : undefined;
  const common = { name: field.name, required: field.required };
  let input;

  if (field.type === 'textarea') {
    input = el('textarea', { ...common, value: value ?? '' });
  } else if (field.type === 'checkbox') {
    input = el('input', { type: 'checkbox', name: field.name, checked: Boolean(value) });
    return el('label', { class: 'check' }, [input, field.label]);
  } else if (field.type === 'select') {
    const options = (state.lookups[field.source] || []).map((opt) => el('option', {
      value: String(opt.id),
      text: opt[LOOKUP_LABEL[field.source]],
      selected: opt.id === value,
    }));
    options.unshift(el('option', { value: '', text: 'Selecione…' }));
    input = el('select', common, options);
  } else if (field.type === 'choice') {
    // Mantém um valor antigo fora da lista para não apagá-lo ao salvar sem mexer no campo.
    const choices = value && !field.options.includes(value) ? [...field.options, value] : field.options;
    const options = choices.map((opt) => el('option', { value: opt, text: opt, selected: opt === value }));
    options.unshift(el('option', { value: '', text: 'Selecione…' }));
    input = el('select', common, options);
  } else {
    const type = { datetime: 'datetime-local', number: 'number', url: 'url' }[field.type] || 'text';
    const shown = field.type === 'datetime' ? toLocalInput(value) : (value ?? '');
    input = el('input', { ...common, type, value: String(shown) });
  }

  return el('label', {}, [
    field.label + (field.required ? ' *' : ''),
    input,
    field.hint ? el('span', { class: 'hint', text: field.hint }) : '',
  ]);
}

function openForm(item) {
  const config = RESOURCES[state.resource];
  state.editing = item || null;
  $('form-title').textContent = item ? config.editTitle : config.newTitle;
  $('fields').replaceChildren(...config.fields.map((f) => buildField(f, item)));
  showError('form-error', '');
  $('list-view').hidden = true;
  $('form-view').hidden = false;
  $('fields').querySelector('input, textarea, select')?.focus();
}

function readForm(config, form, isEdit) {
  const body = {};
  config.fields.forEach((field) => {
    if (field.type === 'multiselect') {
      const ids = [...form.querySelectorAll(`input[name="${field.name}"]:checked`)]
        .map((input) => Number(input.value));
      if (ids.length || !isEdit) body[field.name] = ids;
      return;
    }

    const input = form.elements[field.name];

    if (field.type === 'checkbox') {
      body[field.name] = input.checked;
      return;
    }

    const raw = input.value.trim();
    if (raw === '') {
      if (isEdit && !field.required) body[field.name] = null;
      return;
    }
    if (field.type === 'number' || field.type === 'select') body[field.name] = Number(raw);
    else if (field.type === 'datetime') body[field.name] = new Date(raw).toISOString();
    else body[field.name] = raw;
  });
  return body;
}

async function submitForm(event) {
  event.preventDefault();
  const config = RESOURCES[state.resource];
  const form = event.currentTarget;
  const item = state.editing;
  const button = form.querySelector('button[type="submit"]');

  showError('form-error', '');
  button.disabled = true;
  try {
    const body = readForm(config, form, Boolean(item));
    if (item) await api(`${config.path}/${item.id}`, { method: config.updateMethod || 'PATCH', body });
    else await api(config.path, { method: 'POST', body });
    toast(item ? 'Alterações salvas.' : 'Registro criado.');
    await openResource(state.resource);
  } catch (err) {
    if (err.status !== 401) showError('form-error', err.message);
  } finally {
    button.disabled = false;
  }
}

async function removeItem(item) {
  const config = RESOURCES[state.resource];
  const name = item.title || item.name || item.position || `#${item.id}`;
  if (!confirm(`Excluir ${config.article} "${name}"? Esta ação não pode ser desfeita.`)) return;

  try {
    const path = config.deletePath ? config.deletePath(item.id) : `${config.path}/${item.id}`;
    await api(path, { method: 'DELETE' });
    toast('Registro excluído.');
    await openResource(state.resource);
  } catch (err) {
    if (err.status !== 401) toast(`Não foi possível excluir: ${err.message}`);
  }
}

/* ---------- inicialização ---------- */

$('tabs').replaceChildren(...Object.entries(RESOURCES).map(([key, config]) => el('button', {
  type: 'button',
  'data-resource': key,
  text: config.label,
  onclick: () => openResource(key),
})));

$('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  showError('login-error', '');
  button.disabled = true;
  try {
    const { accessToken } = await api('/auth/login', {
      method: 'POST',
      body: { username: form.elements.username.value, password: form.elements.password.value },
    });
    setToken(accessToken);
    form.reset();
    showApp();
  } catch (err) {
    showError('login-error', err.status === 401 ? 'Usuário ou senha inválidos.' : err.message);
  } finally {
    button.disabled = false;
  }
});

$('logout').addEventListener('click', () => showLogin(''));
$('new-item').addEventListener('click', () => openForm(null));
$('cancel').addEventListener('click', () => openResource(state.resource));
$('item-form').addEventListener('submit', submitForm);

if (getToken()) showApp();
else showLogin('');
