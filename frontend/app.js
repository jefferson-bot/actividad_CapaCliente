import { API_BASE } from './config.js';
const modules = {
  programas: {
    label: 'Programas', singular: 'Programa', icon: '⌂',
    fields: [
      { key: 'nombre', label: 'Nombre del programa', required: true },
      { key: 'codigo', label: 'Código', required: true },
      { key: 'nivel', label: 'Nivel', required: true, options: ['Técnico', 'Tecnólogo', 'Especialización'] },
      { key: 'duracion', label: 'Duración (meses)', type: 'number', min: 1, required: true },
      { key: 'estado', label: 'Inscripciones', type: 'boolean', required: true },
    ],
    columns: ['codigo', 'nombre', 'nivel', 'duracion', 'estado'],
    refs: [],
    title: (row) => row.nombre,
  },
  aprendices: {
    label: 'Aprendices', singular: 'Aprendiz',
    fields: [
      { key: 'documento', label: 'Documento', required: true, pattern: '[0-9]{6,12}', hint: 'Entre 6 y 12 números' },
      { key: 'nombres', label: 'Nombres', required: true, minLength: 2 },
      { key: 'apellidos', label: 'Apellidos', required: true, minLength: 2 },
      { key: 'correo', label: 'Correo electrónico', type: 'email', required: true },
      { key: 'telefono', label: 'Teléfono', required: true, pattern: '[0-9]{10}', hint: '10 dígitos' },
      { key: 'fechaNacimiento', label: 'Fecha de nacimiento', type: 'date', required: true },
      { key: 'ciudad', label: 'Ciudad', required: true },
      { key: 'programaId', label: 'Programa', type: 'relation', resource: 'programas', required: false },
      { key: 'estado', label: 'Estado', required: true, options: ['Activo', 'Inactivo'] },
    ],
    columns: ['documento', 'nombres', 'apellidos', 'correo', 'programaId', 'estado'],
    refs: ['programas'],
    title: (row) => `${row.nombres} ${row.apellidos}`,
  },
  instructores: {
    label: 'Instructores', singular: 'Instructor',
    fields: [
      { key: 'documento', label: 'Documento', required: true, pattern: '[0-9]{6,12}' },
      { key: 'nombres', label: 'Nombres', required: true },
      { key: 'apellidos', label: 'Apellidos', required: true },
      { key: 'correo', label: 'Correo electrónico', type: 'email', required: true },
      { key: 'especialidad', label: 'Especialidad', required: true },
      { key: 'estado', label: 'Activo', type: 'boolean', required: true },
    ],
    columns: ['documento', 'nombres', 'apellidos', 'correo', 'especialidad', 'estado'],
    refs: ['cursos', 'programas'],
    title: (row) => `${row.nombres} ${row.apellidos}`,
  },
  cursos: {
    label: 'Cursos', singular: 'Curso',
    fields: [
      { key: 'nombre', label: 'Nombre del curso', required: true },
      { key: 'descripcion', label: 'Descripción', type: 'textarea' },
      { key: 'horas', label: 'Duración (horas)', type: 'number', min: 1, required: true },
      { key: 'instructorId', label: 'Instructor', type: 'relation', resource: 'instructores', required: true },
      { key: 'programaId', label: 'Programa', type: 'relation', resource: 'programas', required: true },
      { key: 'estado', label: 'Estado', required: true, options: ['Disponible', 'En curso', 'Finalizado'] },
    ],
    columns: ['nombre', 'instructorId', 'programaId', 'horas', 'estado'],
    refs: ['instructores', 'programas'],
    title: (row) => row.nombre,
  },
  matriculas: {
    label: 'Matrículas', singular: 'Matrícula',
    fields: [
      { key: 'aprendizId', label: 'Aprendiz', type: 'relation', resource: 'aprendices', required: true },
      { key: 'cursoId', label: 'Curso', type: 'relation', resource: 'cursos', required: true },
      { key: 'fechaMatricula', label: 'Fecha de matrícula', type: 'date', required: true },
      { key: 'estado', label: 'Estado', required: true, options: ['Matriculado', 'Retirado', 'Finalizado'] },
    ],
    columns: ['aprendizId', 'cursoId', 'fechaMatricula', 'estado'],
    refs: ['aprendices', 'cursos', 'programas'],
    title: (row, cache) => `${displayValue('aprendices', 'aprendizId', row.aprendizId, cache)} · ${displayValue('cursos', 'cursoId', row.cursoId, cache)}`,
  },
  calificaciones: {
    label: 'Calificaciones', singular: 'Calificación',
    fields: [
      { key: 'matriculaId', label: 'Matrícula', type: 'relation', resource: 'matriculas', required: true },
      { key: 'nota', label: 'Nota (0 a 5)', type: 'number', min: 0, max: 5, step: 0.1, required: true },
      { key: 'observacion', label: 'Observación', type: 'textarea' },
      { key: 'fecha', label: 'Fecha', type: 'date', required: true },
    ],
    columns: ['matriculaId', 'nota', 'observacion', 'fecha'],
    refs: ['matriculas', 'aprendices', 'cursos', 'programas'],
    title: (row, cache) => displayValue('calificaciones', 'matriculaId', row.matriculaId, cache),
  },
};

const app = document.querySelector('#app');
const toastElement = document.querySelector('#toast');
const navToggle = document.querySelector('#nav-toggle');
const mainNav = document.querySelector('#main-nav');
const cache = {};
let toastTimer;
const listFilters = {};
const programFilterResources = new Set(['aprendices', 'instructores', 'cursos', 'matriculas', 'calificaciones']);
const courseFilterResources = new Set(['matriculas', 'calificaciones']);

function filtersFor(resource) {
  if (!listFilters[resource]) {
    listFilters[resource] = { search: '', level: '', programId: '', courseId: '', status: 'all' };
  }
  return listFilters[resource];
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

function normalize(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
}

async function api(resource, options = {}) {
  const response = await fetch(`${API_BASE}/${resource}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (!response.ok) {
    let message = `La solicitud falló (HTTP ${response.status}).`;
    try {
      const body = await response.json();
      if (body.error) message = body.error;
    } catch { /* La respuesta no incluía JSON de error. */ }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

function toast(message, error = false) {
  toastElement.textContent = message;
  toastElement.className = `toast show${error ? ' error' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastElement.className = 'toast'; }, 3600);
}

function displayValue(resource, field, value, data = cache) {
  if (value === null || value === undefined || value === '') return '—';
  if (resource === 'calificaciones' && field === 'matriculaId') {
    const enrollment = data.matriculas?.find((row) => row.id === String(value));
    if (!enrollment) return String(value);
    return `${displayValue('aprendices', 'aprendizId', enrollment.aprendizId, data)} · ${displayValue('cursos', 'cursoId', enrollment.cursoId, data)}`;
  }
  const relation = {
    aprendices: { programaId: 'programas' },
    cursos: { instructorId: 'instructores', programaId: 'programas' },
    matriculas: { aprendizId: 'aprendices', cursoId: 'cursos' },
  }[resource]?.[field];
  if (relation) {
    const record = data[relation]?.find((row) => row.id === String(value));
    return record ? modules[relation].title(record, data) : String(value);
  }
  if (field === 'estado' && typeof value === 'boolean') return value ? 'Abierto' : 'Cerrado';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  return String(value);
}

function pageHeading(eyebrow, title, description, actions = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${escapeHtml(eyebrow)}</div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></div><div class="heading-actions">${actions}</div></div>`;
}

function linkButton(href, text, secondary = false) {
  return `<a class="btn${secondary ? ' secondary' : ''}" href="${href}" data-link>${escapeHtml(text)}</a>`;
}

function setNavOpen(open) {
  if (!navToggle || !mainNav) return;
  mainNav.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
}

function setActiveNav() {
  const path = location.pathname.split('/')[1];
  document.querySelectorAll('.main-nav a').forEach((link) => {
    link.classList.toggle('active', link.pathname.split('/')[1] === path && Boolean(path));
  });
}

async function loadRefs(names) {
  await Promise.all(names.map(async (name) => {
    cache[name] = await api(name);
  }));
}

async function renderHome() {
  app.innerHTML = '<div class="loading"><span class="spinner"></span> Cargando resumen...</div>';
  try {
    await Promise.all(Object.keys(modules).map(async (name) => { cache[name] = await api(name); }));
    document.querySelector('#connection').className = 'connection ok';
    document.querySelector('#connection span').textContent = 'API conectada';
    app.innerHTML = `
      <section class="hero">
        <div class="eyebrow" style="color:#ffc93c">Gestión académica</div>
        <h1>Todo el proceso formativo, en un solo lugar.</h1>
        <p>Administra programas, personas, cursos, matrículas y calificaciones desde una plataforma conectada a la API.</p>
        ${linkButton('/aprendices/nuevo', 'Registrar aprendiz')}
      </section>
      <div class="stats">
        ${Object.entries(modules).slice(0, 3).map(([name, config]) => `<div class="stat"><span>${config.label}</span><strong>${cache[name].length}</strong></div>`).join('')}
      </div>
      <div class="page-heading"><div><h2>Programas formativos</h2><p>Explora la oferta y comienza una inscripción.</p></div>${linkButton('/programas', 'Ver todos')}</div>
      <section class="module-grid">
        ${cache.programas.slice(0, 3).map((program) => `<a class="module-card" href="/programas/${encodeURIComponent(program.id)}" data-link><strong>${escapeHtml(program.codigo)} · ${escapeHtml(program.nombre)}</strong><span>${escapeHtml(program.nivel)} · ${escapeHtml(program.duracion)} meses · ${program.estado ? 'Inscripciones abiertas' : 'Cerrado'}</span></a>`).join('') || '<div class="empty">Todavía no hay programas registrados.</div>'}
      </section>
      <h2 class="section-title">Módulos</h2>
      <section class="module-grid">
        ${Object.entries(modules).map(([name, config]) => `<a class="module-card" href="/${name}" data-link><strong>${config.label}</strong><span>${cache[name].length} registros · Ver listado →</span></a>`).join('')}
      </section>`;
  } catch (error) {
    document.querySelector('#connection').className = 'connection bad';
    document.querySelector('#connection span').textContent = 'API sin conexión';
    app.innerHTML = `<section class="error-panel"><strong>No se pudo conectar con la API.</strong><p>${escapeHtml(error.message)}</p><p>Inicia el backend y vuelve a intentarlo.</p><button class="btn" data-action="retry">Reintentar</button></section>`;
  }
}

function renderCell(resource, field, row) {
  const value = row[field];
  if (field === 'estado') {
    const active = value === true || value === 'Activo' || value === 'Disponible' || value === 'Matriculado' || value === 'En curso';
    return `<span class="status-pill${active ? '' : ' off'}">${escapeHtml(displayValue(resource, field, value))}</span>`;
  }
  return escapeHtml(displayValue(resource, field, value));
}

async function renderList(resource) {
  const config = modules[resource];
  const filters = filtersFor(resource);
  app.innerHTML = '<div class="loading"><span class="spinner"></span> Cargando registros...</div>';
  try {
    const needed = [...new Set([resource, ...config.refs])];
    await loadRefs(needed);
    document.querySelector('#connection').className = 'connection ok';
    document.querySelector('#connection span').textContent = 'API conectada';
    const actions = linkButton(`/${resource}/nuevo`, `+ Crear ${config.singular.toLowerCase()}`);
    const toolbar = `
      <div class="toolbar">
        <input class="search-input" type="search" data-search="${resource}" placeholder="Buscar por nombre, curso o programa..." value="${escapeHtml(filters.search)}" aria-label="Buscar en ${escapeHtml(config.label.toLowerCase())}">
        ${resource === 'programas' ? `<select class="filter-select" data-resource="${resource}" data-filter="level" aria-label="Filtrar por nivel"><option value="">Todos los niveles</option>${[...new Set(cache.programas.map((row) => row.nivel))].map((level) => `<option value="${escapeHtml(level)}" ${level === filters.level ? 'selected' : ''}>${escapeHtml(level)}</option>`).join('')}</select>` : ''}
        ${programFilterResources.has(resource) ? `<select class="filter-select" data-resource="${resource}" data-filter="programId" aria-label="Filtrar por programa"><option value="">Todos los programas</option>${cache.programas.map((program) => `<option value="${escapeHtml(program.id)}" ${program.id === filters.programId ? 'selected' : ''}>${escapeHtml(program.nombre)}</option>`).join('')}</select>` : ''}
        ${courseFilterResources.has(resource) ? `<select class="filter-select" data-resource="${resource}" data-filter="courseId" aria-label="Filtrar por curso"><option value="">Todos los cursos</option>${cache.cursos.map((course) => `<option value="${escapeHtml(course.id)}" ${course.id === filters.courseId ? 'selected' : ''}>${escapeHtml(course.nombre)}</option>`).join('')}</select>` : ''}
        ${cache[resource].some((row) => row.estado !== undefined) ? `<select class="filter-select" data-resource="${resource}" data-filter="status" aria-label="Filtrar por estado"><option value="all">Todos los estados</option>${[...new Set(cache[resource].map((row) => row.estado).filter((value) => value !== undefined).map(String))].map((status) => `<option value="${escapeHtml(status)}" ${status === String(filters.status) ? 'selected' : ''}>${escapeHtml(displayValue(resource, 'estado', status === 'true' ? true : status === 'false' ? false : status))}</option>`).join('')}</select>` : ''}
      </div>`;
    app.innerHTML = `
      ${pageHeading('Administración', config.label, `Consulta y administra los registros de ${config.label.toLowerCase()}.`, actions)}
      ${toolbar}
      <div id="list-results"></div>`;
    renderListResults(resource);
  } catch (error) {
    document.querySelector('#connection').className = 'connection bad';
    document.querySelector('#connection span').textContent = 'API sin conexión';
    app.innerHTML = `<section class="error-panel"><strong>No se pudieron cargar ${config.label.toLowerCase()}.</strong><p>${escapeHtml(error.message)}</p><button class="btn" data-action="retry">Reintentar</button></section>`;
  }
}

function renderListResults(resource) {
  const config = modules[resource];
  const filters = filtersFor(resource);
  const results = document.querySelector('#list-results');
  if (!results) return;
  const rows = cache[resource].filter((row) => {
    const query = normalize(filters.search.trim());
    const searchValues = [modules[resource].title(row, cache), ...Object.values(row)];
    const programIds = getProgramIds(resource, row);
    const courseId = getCourseId(resource, row);
    searchValues.push(...programIds.map((id) => cache.programas?.find((program) => program.id === id)?.nombre));
    searchValues.push(cache.cursos?.find((course) => course.id === courseId)?.nombre);
    for (const field of config.columns) {
      searchValues.push(displayValue(resource, field, row[field]));
    }
    if (resource === 'instructores') {
      searchValues.push(...(cache.cursos || [])
        .filter((course) => course.instructorId === row.id)
        .map((course) => course.nombre));
    }
    const hasProgram = !filters.programId || programIds.includes(filters.programId);
    const hasCourse = !filters.courseId || courseId === filters.courseId;
    const hasLevel = resource !== 'programas' || !filters.level || row.nivel === filters.level;
    const hasStatus = filters.status === 'all' || String(row.estado) === filters.status;
    return (!query || searchValues.some((value) => normalize(value).includes(query))) &&
      hasProgram && hasCourse && hasLevel && hasStatus;
  });
  const table = rows.length ? `
      <div class="table-wrap"><table>
        <thead><tr>${config.columns.map((field) => `<th>${escapeHtml(config.fields.find((item) => item.key === field)?.label || field)}</th>`).join('')}<th aria-label="Acciones"></th></tr></thead>
        <tbody>${rows.map((row) => `<tr>
          ${config.columns.map((field, index) => {
            const label = config.fields.find((item) => item.key === field)?.label || field;
            return `<td data-label="${escapeHtml(label)}">${index === 0 ? `<a class="record-name" href="/${resource}/${encodeURIComponent(row.id)}" data-link>${renderCell(resource, field, row)}</a>` : renderCell(resource, field, row)}</td>`;
          }).join('')}
          <td class="actions-cell"><div class="row-actions">
            <a class="icon-btn" href="/${resource}/${encodeURIComponent(row.id)}" data-link aria-label="Ver detalle" title="Ver detalle">↗</a>
            <a class="icon-btn" href="/${resource}/${encodeURIComponent(row.id)}/editar" data-link aria-label="Editar" title="Editar">✎</a>
            <button class="icon-btn" data-delete="${escapeHtml(row.id)}" aria-label="Eliminar" title="Eliminar">⌫</button>
          </div></td>
        </tr>`).join('')}</tbody>
      </table></div>` : `<div class="empty"><strong>${cache[resource].length ? 'No hay coincidencias' : 'Todavía no hay registros'}</strong>${cache[resource].length ? 'Cambia los filtros para ver más resultados.' : `Crea el primer registro de ${config.label.toLowerCase()}.`}</div>`;
  results.innerHTML = `<p class="eyebrow">${rows.length} ${rows.length === 1 ? 'registro' : 'registros'}</p>${table}`;
}

function getCourseId(resource, row) {
  if (resource === 'matriculas') return row.cursoId;
  if (resource === 'calificaciones') {
    return cache.matriculas?.find((enrollment) => enrollment.id === row.matriculaId)?.cursoId;
  }
  return null;
}

function getProgramIds(resource, row) {
  if (resource === 'aprendices' || resource === 'cursos') return row.programaId ? [row.programaId] : [];
  if (resource === 'instructores') {
    return [...new Set((cache.cursos || [])
      .filter((course) => course.instructorId === row.id && course.programaId)
      .map((course) => course.programaId))];
  }
  let learnerId;
  if (resource === 'matriculas') learnerId = row.aprendizId;
  if (resource === 'calificaciones') {
    learnerId = cache.matriculas?.find((enrollment) => enrollment.id === row.matriculaId)?.aprendizId;
  }
  const learner = cache.aprendices?.find((record) => record.id === learnerId);
  return learner?.programaId ? [learner.programaId] : [];
}

function inputFor(field, value, data) {
  const valueAttr = value === undefined || value === null ? '' : String(value);
  const required = field.required ? ' required' : '';
  const min = field.min !== undefined ? ` min="${field.min}"` : '';
  const max = field.max !== undefined ? ` max="${field.max}"` : '';
  const step = field.step ? ` step="${field.step}"` : '';
  const pattern = field.pattern ? ` pattern="${field.pattern}"` : '';
  const length = field.minLength ? ` minlength="${field.minLength}"` : '';
  let control;
  if (field.type === 'relation') {
    const options = (data[field.resource] || []).map((row) => {
      const title = modules[field.resource].title(row, data);
      return `<option value="${escapeHtml(row.id)}" ${String(value) === String(row.id) ? 'selected' : ''}>${escapeHtml(title)}</option>`;
    }).join('');
    control = `<select id="${field.key}" name="${field.key}"${required}><option value="">Selecciona ${escapeHtml(field.label.toLowerCase())}</option>${options}</select>`;
    if (!data[field.resource]?.length) {
      control += `<small class="hint">Primero crea un registro en ${escapeHtml(modules[field.resource].label)}.</small>`;
    }
  } else if (field.type === 'boolean') {
    const selected = value === undefined ? true : Boolean(value);
    control = `<select id="${field.key}" name="${field.key}"${required}><option value="true" ${selected ? 'selected' : ''}>Sí</option><option value="false" ${!selected ? 'selected' : ''}>No</option></select>`;
  } else if (field.options) {
    control = `<select id="${field.key}" name="${field.key}"${required}><option value="">Selecciona una opción</option>${field.options.map((option) => `<option value="${escapeHtml(option)}" ${valueAttr === option ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select>`;
  } else if (field.type === 'textarea') {
    control = `<textarea id="${field.key}" name="${field.key}"${required}>${escapeHtml(valueAttr)}</textarea>`;
  } else {
    const inputType = field.type || 'text';
    const maxDate = inputType === 'date' && field.key === 'fechaNacimiento' ? ` max="${new Date().toISOString().slice(0, 10)}"` : '';
    control = `<input id="${field.key}" name="${field.key}" type="${inputType}" value="${escapeHtml(valueAttr)}"${required}${min}${max}${step}${pattern}${length}${maxDate}>`;
  }
  return `<div class="field"><label for="${field.key}">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>${control}${field.hint ? `<small class="hint">${escapeHtml(field.hint)}</small>` : ''}</div>`;
}

async function renderForm(resource, id = null) {
  const config = modules[resource];
  app.innerHTML = '<div class="loading"><span class="spinner"></span> Preparando formulario...</div>';
  try {
    await loadRefs(config.refs);
    const current = id ? await api(`${resource}/${encodeURIComponent(id)}`) : {};
    const queryProgram = new URLSearchParams(location.search).get('programaId');
    if (!id && resource === 'aprendices') {
      current.programaId = queryProgram || '';
      current.estado = 'Activo';
    }
    if (!id && resource === 'instructores') current.estado = true;
    if (!id && resource === 'programas') current.estado = true;
    if (!id && resource === 'cursos') current.estado = 'Disponible';
    if (!id && resource === 'matriculas') {
      current.estado = 'Matriculado';
      current.fechaMatricula = new Date().toISOString().slice(0, 10);
    }
    if (!id && resource === 'calificaciones') current.fecha = new Date().toISOString().slice(0, 10);
    const heading = id ? `Editar ${config.singular.toLowerCase()}` : `Crear ${config.singular.toLowerCase()}`;
    app.innerHTML = `
      <a class="back-link" href="/${resource}" data-link>← Volver a ${config.label.toLowerCase()}</a>
      ${pageHeading('Formulario', heading, id ? 'Actualiza los datos y guarda los cambios.' : 'Completa los campos para crear el registro.')}
      <form class="form-panel" id="record-form" data-resource="${resource}" data-id="${escapeHtml(id || '')}">
        <div class="form-grid">${config.fields.map((field) => {
          const value = current[field.key];
          const full = field.type === 'textarea' || ['correo', 'descripcion'].includes(field.key);
          return inputFor(field, value, cache).replace('class="field"', `class="field${full ? ' full' : ''}"`);
        }).join('')}</div>
        <div class="form-actions"><button class="btn" type="submit">${id ? 'Guardar cambios' : 'Crear registro'}</button>${linkButton(`/${resource}`, 'Cancelar', true)}</div>
      </form>`;
  } catch (error) {
    app.innerHTML = `<section class="error-panel"><strong>No se pudo preparar el formulario.</strong><p>${escapeHtml(error.message)}</p>${linkButton(`/${resource}`, 'Volver al listado', true)}</section>`;
  }
}

async function renderDetail(resource, id) {
  const config = modules[resource];
  app.innerHTML = '<div class="loading"><span class="spinner"></span> Cargando detalle...</div>';
  try {
    await loadRefs([...new Set(config.refs)]);
    const row = await api(`${resource}/${encodeURIComponent(id)}`);
    const actions = `${linkButton(`/${resource}/${encodeURIComponent(id)}/editar`, 'Editar') }<button class="btn danger" data-delete="${escapeHtml(row.id)}">Eliminar</button>`;
    app.innerHTML = `
      <a class="back-link" href="/${resource}" data-link>← Volver a ${config.label.toLowerCase()}</a>
      ${pageHeading(config.label, config.title(row, cache), 'Detalle del registro y sus relaciones.', actions)}
      <section class="detail-panel"><dl class="detail-grid">
        ${config.fields.map((field) => `<div class="detail-item"><dt>${escapeHtml(field.label)}</dt><dd>${escapeHtml(displayValue(resource, field.key, row[field.key]))}</dd></div>`).join('')}
        <div class="detail-item"><dt>Identificador</dt><dd>${escapeHtml(row.id)}</dd></div>
      </dl></section>`;
  } catch (error) {
    app.innerHTML = `<section class="error-panel"><strong>No se pudo cargar el detalle.</strong><p>${escapeHtml(error.message)}</p>${linkButton(`/${resource}`, 'Volver al listado', true)}</section>`;
  }
}

function route() {
  const parts = location.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  setActiveNav();
  if (!parts.length) return renderHome();
  const [resource, id, action] = parts;
  if (!modules[resource]) {
    app.innerHTML = `<section class="empty"><strong>Página no encontrada</strong>${linkButton('/', 'Ir al inicio', true)}</section>`;
    return;
  }
  if (!id) return renderList(resource);
  if (id === 'nuevo' && !action) return renderForm(resource);
  if (action === 'editar' && id !== 'nuevo') return renderForm(resource, id);
  if (!action) return renderDetail(resource, id);
  app.innerHTML = `<section class="empty"><strong>Página no encontrada</strong>${linkButton(`/${resource}`, 'Volver al listado', true)}</section>`;
}

function navigate(url) {
  setNavOpen(false);
  history.pushState({}, '', url);
  route();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

if (navToggle && mainNav) {
  navToggle.addEventListener('click', () => {
    setNavOpen(!mainNav.classList.contains('open'));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mainNav.classList.contains('open')) setNavOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (mainNav.classList.contains('open') && !event.target.closest('.topbar')) setNavOpen(false);
  });
}

document.addEventListener('click', async (event) => {
  const link = event.target.closest('a[data-link]');
  if (link) {
    event.preventDefault();
    navigate(link.getAttribute('href'));
    return;
  }
  const deleteButton = event.target.closest('[data-delete]');
  if (deleteButton) {
    const recordId = deleteButton.dataset.delete;
    const resource = location.pathname.split('/').filter(Boolean)[0];
    if (!confirm(`¿Eliminar este registro de ${modules[resource].label.toLowerCase()}? Esta acción no se puede deshacer.`)) return;
    deleteButton.disabled = true;
    try {
      await api(`${resource}/${encodeURIComponent(recordId)}`, { method: 'DELETE' });
      toast('Registro eliminado correctamente.');
      navigate(`/${resource}`);
    } catch (error) {
      toast(error.message, true);
      deleteButton.disabled = false;
    }
    return;
  }
  if (event.target.closest('[data-action="retry"]')) route();
});

document.addEventListener('input', (event) => {
  if (event.target.matches('[data-search]')) {
    const resource = event.target.dataset.search;
    filtersFor(resource).search = event.target.value;
    renderListResults(resource);
  }
});

document.addEventListener('change', (event) => {
  if (event.target.matches('[data-filter]')) {
    const { resource, filter } = event.target.dataset;
    filtersFor(resource)[filter] = event.target.value;
    renderListResults(resource);
  }
});

document.addEventListener('submit', async (event) => {
  if (event.target.id !== 'record-form') return;
  event.preventDefault();
  const form = event.target;
  if (!form.reportValidity()) return;
  const resource = form.dataset.resource;
  const id = form.dataset.id;
  const body = Object.fromEntries(new FormData(form));
  for (const field of modules[resource].fields) {
    if (field.type === 'number' && body[field.key] !== '') body[field.key] = Number(body[field.key]);
    if (field.type === 'boolean') body[field.key] = body[field.key] === 'true';
    if (field.type === 'relation' && !body[field.key] && !field.required) body[field.key] = null;
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Guardando...';
  try {
    const record = await api(id ? `${resource}/${encodeURIComponent(id)}` : resource, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(body),
    });
    toast(id ? 'Cambios guardados correctamente.' : 'Registro creado correctamente.');
    navigate(`/${resource}/${encodeURIComponent(record.id)}`);
  } catch (error) {
    toast(error.message, true);
    button.disabled = false;
    button.textContent = id ? 'Guardar cambios' : 'Crear registro';
  }
});

window.addEventListener('popstate', route);
route();
