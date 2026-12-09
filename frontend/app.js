import { API_BASE } from './config.js';

const SENA_ACTIVE_STATES = new Set([
  'Activo', 'En etapa lectiva', 'En etapa productiva', 'Por certificar',
  'Certificado', 'Disponible', 'Matriculado', 'En curso',
]);
const SENA_WARN_STATES = new Set(['Aplazado', 'Trasladado', 'Condicionado', 'En mejoramiento']);

const moduleGuides = {
  programas: 'Catálogo de referencia: el código de esta aplicación es interno. Confirma nombre, nivel, duración y convocatoria en la ficha y los canales oficiales antes de registrar cupos.',
  aprendices: 'El aplicativo comprueba los datos básicos y evita documentos o correos duplicados. Registra la información tal como aparece en los documentos y sistemas institucionales.',
  instructores: 'Registra únicamente información verificada. Los perfiles de ejemplo están inactivos y no representan instructores reales del SENA.',
  cursos: 'Regla de integridad del aplicativo: relaciona cada curso con un programa y con un instructor activo.',
  matriculas: 'Regla de integridad del aplicativo: no permite duplicar la matrícula de una persona en el mismo curso.',
  calificaciones: 'El aplicativo permite notas de 0.0 a 5.0 y muestra una equivalencia A/D de referencia. Confirma el resultado de aprendizaje y la escala aplicable con el instructor.',
};

const formNormGuides = {
  programas: {
    title: 'Antes de registrar un programa',
    rules: [
      'El código es un identificador interno de este aplicativo; no es el código oficial del programa ni el número de ficha.',
      'Verifica el nombre, nivel y duración en el diseño curricular o ficha oficial; los valores de ejemplo son orientativos.',
      'Marca las inscripciones como abiertas únicamente después de confirmar una convocatoria vigente en los canales oficiales del SENA.',
    ],
  },
  aprendices: {
    title: 'Orientación para registrar un aprendiz',
    rules: [
      'La validación de este aplicativo acepta documentos de 6 a 12 dígitos y celulares de 10 dígitos; confirma los requisitos documentales de la convocatoria.',
      'Usa un correo vigente que el aprendiz pueda consultar y verifica los datos antes de guardar.',
      'El estado es un dato de seguimiento local: ajústalo a la situación confirmada en los sistemas institucionales.',
    ],
  },
  instructores: {
    title: 'Orientación para registrar un instructor',
    rules: [
      'Documento y correo son únicos dentro de este aplicativo; registra únicamente datos verificados y autorizados.',
      'Describe el área técnica o transversal según el perfil confirmado por el centro de formación.',
      'Los perfiles demostrativos del catálogo están inactivos y no deben asignarse a cursos reales.',
    ],
  },
  cursos: {
    title: 'Reglas del aplicativo para registrar un curso',
    rules: [
      'Selecciona un programa y un instructor activo; estas relaciones son obligatorias en el aplicativo.',
      'La duración debe ser mayor que cero. Usa las horas definidas en la planeación o ficha correspondiente.',
      'El estado es de seguimiento local y no reemplaza los registros institucionales.',
    ],
  },
  matriculas: {
    title: 'Reglas del aplicativo para registrar una matrícula',
    rules: [
      'El aplicativo evita repetir la combinación de aprendiz y curso.',
      'La fecha debe corresponder al registro confirmado y se captura en formato año-mes-día.',
      'Actualiza el estado local según la información confirmada por el centro de formación.',
    ],
  },
  calificaciones: {
    title: 'Registro de evaluación y equivalencia del aplicativo',
    rules: [
      'El aplicativo acepta una nota entre 0.0 y 5.0 y muestra A/D como equivalencia local de referencia.',
      'La nota y el estado del resultado de aprendizaje deben corresponder a los criterios y evidencias definidos por el instructor.',
      'Registra en Observación la evidencia o el seguimiento pertinente, evitando información personal innecesaria.',
    ],
  },
};

const modules = {
  programas: {
    label: 'Programas', singular: 'Programa', icon: '⌂',
    fields: [
      { key: 'nombre', label: 'Nombre del programa', required: true },
      { key: 'codigo', label: 'Código interno del aplicativo', required: true, hint: 'Identificador único local; no es el código oficial SENA ni el número de ficha.' },
      {
        key: 'nivel', label: 'Nivel de formación', required: true,
        options: ['Operario', 'Auxiliar', 'Técnico', 'Tecnólogo', 'Especialización Tecnológica', 'Formación Complementaria'],
      },
      { key: 'duracion', label: 'Duración (meses)', type: 'number', min: 1, required: true, hint: 'Confirma la duración en la ficha o diseño curricular oficial.' },
      { key: 'estado', label: 'Inscripciones abiertas', type: 'boolean', required: true, hint: 'Marca Sí solo si verificaste una convocatoria vigente.' },
    ],
    columns: ['codigo', 'nombre', 'nivel', 'duracion', 'estado'],
    refs: [],
    title: (row) => row.nombre,
  },
  aprendices: {
    label: 'Aprendices', singular: 'Aprendiz',
    fields: [
      { key: 'documento', label: 'Documento', required: true, pattern: '[0-9]{6,12}', hint: 'Validación local: entre 6 y 12 dígitos, sin puntos ni espacios.' },
      { key: 'nombres', label: 'Nombres', required: true, minLength: 2 },
      { key: 'apellidos', label: 'Apellidos', required: true, minLength: 2 },
      { key: 'correo', label: 'Correo electrónico', type: 'email', required: true, hint: 'Usa un correo activo y verificado por el aprendiz.' },
      { key: 'telefono', label: 'Teléfono celular', required: true, pattern: '[0-9]{10}', hint: 'Validación local: 10 dígitos.' },
      { key: 'fechaNacimiento', label: 'Fecha de nacimiento', type: 'date', required: true },
      { key: 'ciudad', label: 'Ciudad / Municipio', required: true },
      { key: 'programaId', label: 'Programa de formación', type: 'relation', resource: 'programas', required: false },
      {
        key: 'estado', label: 'Estado académico SENA', required: true,
        options: [
          'Activo', 'En etapa lectiva', 'En etapa productiva', 'Aplazado',
          'Trasladado', 'Condicionado', 'Por certificar', 'Certificado',
          'Retiro voluntario', 'Inactivo',
        ],
      },
    ],
    columns: ['documento', 'nombres', 'apellidos', 'correo', 'programaId', 'estado'],
    refs: ['programas'],
    title: (row) => `${row.nombres} ${row.apellidos}`,
  },
  instructores: {
    label: 'Instructores', singular: 'Instructor',
    fields: [
      { key: 'documento', label: 'Documento', required: true, pattern: '[0-9]{6,12}', hint: 'Entre 6 y 12 dígitos' },
      { key: 'nombres', label: 'Nombres', required: true },
      { key: 'apellidos', label: 'Apellidos', required: true },
      { key: 'correo', label: 'Correo electrónico', type: 'email', required: true },
      { key: 'especialidad', label: 'Especialidad técnica o transversal', required: true, hint: 'Registra el área verificada para este instructor.' },
      { key: 'estado', label: 'Activo', type: 'boolean', required: true },
    ],
    columns: ['documento', 'nombres', 'apellidos', 'correo', 'especialidad', 'estado'],
    refs: ['cursos', 'programas'],
    title: (row) => `${row.nombres} ${row.apellidos}`,
  },
  cursos: {
    label: 'Cursos', singular: 'Curso',
    fields: [
      { key: 'nombre', label: 'Nombre del curso / competencia', required: true },
      { key: 'descripcion', label: 'Descripción / Resultados de aprendizaje', type: 'textarea' },
      { key: 'horas', label: 'Duración (horas)', type: 'number', min: 1, required: true },
      { key: 'instructorId', label: 'Instructor', type: 'relation', resource: 'instructores', required: true },
      { key: 'programaId', label: 'Programa', type: 'relation', resource: 'programas', required: true },
      { key: 'estado', label: 'Estado', required: true, options: ['Disponible', 'En curso', 'En mejoramiento', 'Finalizado'] },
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
      {
        key: 'estado', label: 'Estado de matrícula', required: true,
        options: ['Matriculado', 'En etapa lectiva', 'En etapa productiva', 'Aplazado', 'Retirado', 'Finalizado'],
      },
    ],
    columns: ['aprendizId', 'cursoId', 'fechaMatricula', 'estado'],
    refs: ['aprendices', 'cursos', 'programas'],
    title: (row, cache) => `${displayValue('aprendices', 'aprendizId', row.aprendizId, cache)} · ${displayValue('cursos', 'cursoId', row.cursoId, cache)}`,
  },
  calificaciones: {
    label: 'Calificaciones', singular: 'Calificación',
    fields: [
      { key: 'matriculaId', label: 'Matrícula', type: 'relation', resource: 'matriculas', required: true },
      { key: 'nota', label: 'Nota (0.0 a 5.0)', type: 'number', min: 0, max: 5, step: 0.1, required: true, hint: 'Equivalencia local de referencia: ≥ 3.0 = A · < 3.0 = D. Confirma los criterios de evaluación aplicables.' },
      { key: 'observacion', label: 'Observación / Evidencia', type: 'textarea' },
      { key: 'fecha', label: 'Fecha de evaluación', type: 'date', required: true },
    ],
    columns: ['matriculaId', 'nota', 'observacion', 'fecha'],
    refs: ['matriculas', 'aprendices', 'cursos', 'programas'],
    title: (row, cache) => displayValue('calificaciones', 'matriculaId', row.matriculaId, cache),
  },
};

const senaRulesSections = {
  reglamento: [
    {
      tag: 'Principios · Acuerdo 009/2024',
      title: 'Enfoque restaurativo y formativo',
      body: 'El Reglamento del Aprendiz SENA (Acuerdo 009 de 2024) prioriza medidas formativas y de acompañamiento antes que sanciones, garantizando el debido proceso y la permanencia del aprendiz en su formación.',
      items: [
        'Aplica a formación presencial, virtual, a distancia y dual.',
        'Integra el uso responsable de SOFIA Plus y Zajuna.',
        'Diferencia entre incumplimiento puntual y deserción con debido proceso.',
      ],
    },
    {
      tag: 'Etapa Lectiva',
      title: 'Evaluación y seguimiento del aprendizaje',
      body: 'Los resultados de aprendizaje se valoran con las evidencias y criterios definidos para el programa y orientados por el instructor.',
      items: [
        'La escala numérica y la etiqueta A/D mostradas en este aplicativo son una equivalencia local de referencia.',
        'Los planes de mejoramiento, sus plazos y su seguimiento deben aplicarse según la versión vigente del reglamento y las indicaciones del centro.',
        'Conserva las evidencias y acuerdos de evaluación en los canales institucionales correspondientes.',
      ],
    },
    {
      tag: 'Etapa Productiva',
      title: 'Alternativas para desarrollar la etapa productiva',
      body: 'El reglamento contempla alternativas para aplicar las competencias en contextos productivos. La opción y sus requisitos dependen del programa y del procedimiento institucional vigente.',
      items: [
        'Consulta con el centro las alternativas habilitadas para el programa y la ficha.',
        'Confirma requisitos, aprobación, seguimiento y documentación antes de iniciar la etapa.',
        'Registra la alternativa confirmada con el equipo responsable de etapa productiva.',
      ],
    },
    {
      tag: 'Novedades y Debido Proceso',
      title: 'Trámites académicos y sanciones',
      body: 'Las novedades y actuaciones académicas requieren el trámite y soporte definidos por el centro. Consulta orientación antes de registrar un cambio de estado en este aplicativo.',
      items: [
        'Entre las novedades que pueden existir están el traslado, aplazamiento, reingreso y retiro voluntario; verifica condiciones y plazos vigentes.',
        'Las decisiones y medidas formativas o disciplinarias corresponden al procedimiento institucional y deben respetar el debido proceso.',
        'Este aplicativo solo guarda un estado local; no solicita ni resuelve novedades oficiales.',
      ],
    },
  ],
  aprendices: [
    {
      tag: 'Ruta del Nuevo Aprendiz',
      title: 'Paso a paso desde el ingreso hasta la certificación',
      body: 'Todo nuevo aprendiz en el SENA Regional Huila recorre cinco etapas ordenadas para completar su formación profesional integral:',
      items: [
        '1. Inscripción y selección con documento y correo válidos.',
        '2. Matrícula e inducción institucional sobre reglamento y plataformas.',
        '3. Etapa lectiva en ambientes físicos, talleres o virtuales.',
        '4. Etapa productiva en empresa, proyecto, pasantía o monitoría.',
        '5. Certificación al aprobar el 100% de resultados de aprendizaje.',
      ],
    },
    {
      tag: 'Niveles de Formación',
      title: 'Niveles de formación y duración',
      body: 'La duración depende del diseño curricular y de la ficha vigente. Usa esta lista como referencia para clasificar el catálogo, no como una oferta o duración oficial confirmada:',
      items: [
        'Operario y Auxiliar.',
        'Técnico y Tecnólogo.',
        'Especialización Tecnológica.',
        'Formación Complementaria.',
      ],
    },
    {
      tag: 'Reglas del Aplicativo',
      title: 'Validaciones de integridad de datos',
      body: 'Para mantener la coherencia de los registros locales, el sistema valida automáticamente:',
      items: [
        'Documento de identidad único (6 a 12 dígitos) y teléfono celular de 10 dígitos.',
        'Correo electrónico único y código único por programa de formación.',
        'Un aprendiz no puede matricularse dos veces en el mismo curso.',
        'No se eliminan registros con matrículas o cursos activos asociados.',
      ],
    },
    {
      tag: 'Bienestar y Convivencia',
      title: 'Derechos y deberes esenciales',
      body: 'La convivencia en los centros SENA se basa en el respeto mutuo, el cuidado de los ambientes y la honestidad académica:',
      items: [
        'Portar identificación institucional y cuidar equipos y laboratorios.',
        'Mantener datos actualizados para notificaciones y citaciones.',
        'Acceder a orientación de bienestar al aprendiz y asesoría de etapa productiva.',
      ],
    },
  ],
};

const manualDocs = [
  {
    id: 'reglamento',
    title: 'Reglamento del Aprendiz SENA (Acuerdo 009 de 2024)',
    audience: 'Para aprendices, instructores y comités de seguimiento',
    description: 'Documento de orientación sobre derechos, deberes, etapas de formación, evaluación, novedades y debido proceso.',
    path: '/manuales/reglamento-aprendiz-sena-acuerdo-009-2024.md',
    pdfPath: '/manuales/reglamento-aprendiz-sena-acuerdo-009-2024.pdf',
    pdfFilename: 'reglamento-aprendiz-sena-acuerdo-009-2024.pdf',
  },
  {
    id: 'nuevos-aprendices',
    title: 'Manual para Nuevos Aprendices y Formaciones SENA',
    audience: 'Ideal para aprendices de primer ingreso y orientación',
    description: 'Guía de referencia sobre la ruta de ingreso, niveles formativos y reglas internas de captura del aplicativo.',
    path: '/manuales/manual-nuevos-aprendices-y-formaciones.md',
    pdfPath: '/manuales/manual-nuevos-aprendices-y-formaciones.pdf',
    pdfFilename: 'manual-nuevos-aprendices-y-formaciones.pdf',
  },
];

const app = document.querySelector('#app');
const toastElement = document.querySelector('#toast');
const navToggle = document.querySelector('#nav-toggle');
const mainNav = document.querySelector('#main-nav');
const cache = {};
let toastTimer;
const listFilters = {};
const rulesState = { tab: 'reglamento', search: '', selectedManual: manualDocs[0].id, manualText: '' };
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
    const enrollment = data.matriculas?.find((row) => String(row.id) === String(value));
    if (!enrollment) return String(value);
    return `${displayValue('aprendices', 'aprendizId', enrollment.aprendizId, data)} · ${displayValue('cursos', 'cursoId', enrollment.cursoId, data)}`;
  }
  const relation = {
    aprendices: { programaId: 'programas' },
    cursos: { instructorId: 'instructores', programaId: 'programas' },
    matriculas: { aprendizId: 'aprendices', cursoId: 'cursos' },
  }[resource]?.[field];
  if (relation) {
    const record = data[relation]?.find((row) => String(row.id) === String(value));
    return record ? modules[relation].title(record, data) : String(value);
  }
  if (field === 'estado' && typeof value === 'boolean') return value ? 'Abierto' : 'Cerrado';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  return String(value);
}

function formatGradePill(nota) {
  const num = Number(nota);
  if (!Number.isFinite(num)) return escapeHtml(nota);
  const approved = num >= 3;
  return `<span class="status-pill${approved ? '' : ' warn'}">${num.toFixed(1)} · ${approved ? 'A (Aprobado)' : 'D (Mejoramiento)'}</span>`;
}

function pageHeading(eyebrow, title, description, actions = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${escapeHtml(eyebrow)}</div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></div><div class="heading-actions">${actions}</div></div>`;
}

function linkButton(href, text, variant = 'primary') {
  const cls = variant === true || variant === 'secondary' ? ' secondary'
    : variant === 'navy' ? ' navy'
      : variant === 'ghost-light' ? ' ghost-light'
        : variant === 'primary-hero' ? ' primary-hero'
          : '';
  return `<a class="btn${cls}" href="${href}" data-link>${escapeHtml(text)}</a>`;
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
  app.innerHTML = '<div class="loading"><span class="spinner"></span> Cargando resumen institucional...</div>';
  try {
    await Promise.all(Object.keys(modules).map(async (name) => { cache[name] = await api(name); }));
    document.querySelector('#connection').className = 'connection ok';
    document.querySelector('#connection span').textContent = 'API conectada';
    app.innerHTML = `
      <section class="hero">
        <div class="hero-badge">SENA · Regional Huila · Acuerdo 009 de 2024</div>
        <h1>Formación profesional integral, clara y conectada.</h1>
        <p>Organiza programas, aprendices, instructores, cursos, matrículas y calificaciones; consulta también material de orientación sobre el Reglamento del Aprendiz SENA.</p>
        <div class="hero-actions">
          ${linkButton('/aprendices/nuevo', 'Registrar nuevo aprendiz', 'primary-hero')}
          ${linkButton('/reglamento', 'Consultar reglas y manuales', 'ghost-light')}
        </div>
      </section>
      <div class="catalog-notice" role="note"><strong>Importante:</strong> los registros iniciales son ejemplos para probar el aplicativo. La oferta, los cupos y las convocatorias cambian por centro y fecha; verifícalos en los canales oficiales antes de orientar una inscripción.</div>
      <div class="stats">
        <div class="stat"><span>Programas formativos</span><strong>${cache.programas.length}</strong><small>Registros de referencia</small></div>
        <div class="stat"><span>Aprendices</span><strong>${cache.aprendices.length}</strong><small>Etapa lectiva y productiva</small></div>
        <div class="stat"><span>Instructores</span><strong>${cache.instructores.length}</strong><small>Talento técnico y transversal</small></div>
      </div>
      <section class="sena-roadmap" aria-label="Ruta del nuevo aprendiz SENA">
        <div class="sena-roadmap-head">
          <h2>Ruta del nuevo aprendiz SENA</h2>
          ${linkButton('/reglamento', 'Ver reglamento completo →', 'secondary')}
        </div>
        <div class="roadmap-steps">
          <div class="roadmap-step"><b>1</b><strong>Inscripción</strong><span>Registro con documento y correo activo.</span></div>
          <div class="roadmap-step"><b>2</b><strong>Matrícula e Inducción</strong><span>Asignación al programa e inducción SENA.</span></div>
          <div class="roadmap-step"><b>3</b><strong>Etapa Lectiva</strong><span>Competencias, evidencias y seguimiento del instructor.</span></div>
          <div class="roadmap-step"><b>4</b><strong>Etapa Productiva</strong><span>Contrato, vínculo laboral, proyecto, pasantía o monitoría.</span></div>
          <div class="roadmap-step"><b>5</b><strong>Certificación</strong><span>Resultados aprobados (A) y titulación SENA.</span></div>
        </div>
      </section>
      <div class="page-heading"><div><h2>Programas formativos</h2><p>Explora la oferta vigente y registra nuevos aprendices.</p></div>${linkButton('/programas', 'Ver todos', 'navy')}</div>
      <section class="module-grid">
        ${cache.programas.slice(0, 3).map((program) => `<a class="module-card" href="/programas/${encodeURIComponent(program.id)}" data-link><strong>${escapeHtml(program.codigo)} · ${escapeHtml(program.nombre)}</strong><span>${escapeHtml(program.nivel)} · ${escapeHtml(program.duracion)} meses · ${program.estado ? 'Inscripciones abiertas' : 'Cerrado'}</span></a>`).join('') || '<div class="empty">Todavía no hay programas registrados.</div>'}
      </section>
      <h2 class="section-title">Módulos del sistema</h2>
      <section class="module-grid">
        ${Object.entries(modules).map(([name, config]) => `<a class="module-card" href="/${name}" data-link><strong>${config.label}</strong><span>${cache[name].length} registros · Abrir módulo →</span></a>`).join('')}
        <a class="module-card" href="/reglamento" data-link><strong>Reglas y Manuales SENA</strong><span>Acuerdo 009 de 2024, guía para nuevos aprendices y anexos descargables →</span></a>
      </section>`;
  } catch (error) {
    document.querySelector('#connection').className = 'connection bad';
    document.querySelector('#connection span').textContent = 'API sin conexión';
    app.innerHTML = `<section class="error-panel"><strong>No se pudo conectar con la API.</strong><p>${escapeHtml(error.message)}</p><p>Inicia el backend y vuelve a intentarlo, o consulta los <a href="/reglamento" data-link>manuales y reglas SENA</a>.</p><button class="btn" data-action="retry">Reintentar</button></section>`;
  }
}

function renderCell(resource, field, row) {
  const value = row[field];
  if (resource === 'calificaciones' && field === 'nota') {
    return formatGradePill(value);
  }
  if (field === 'estado') {
    const active = value === true || SENA_ACTIVE_STATES.has(value);
    const warn = SENA_WARN_STATES.has(value);
    const cls = active ? '' : warn ? ' warn' : ' off';
    return `<span class="status-pill${cls}">${escapeHtml(displayValue(resource, field, value))}</span>`;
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
    const guide = moduleGuides[resource]
      ? `<div class="info-banner"><span>${escapeHtml(moduleGuides[resource])}</span><a href="/reglamento" data-link>Consultar orientación →</a></div>`
      : '';
    const toolbar = `
      <div class="toolbar">
        <input class="search-input" type="search" data-search="${resource}" placeholder="Buscar por nombre, documento, curso o programa..." value="${escapeHtml(filters.search)}" aria-label="Buscar en ${escapeHtml(config.label.toLowerCase())}">
        ${resource === 'programas' ? `<select class="filter-select" data-resource="${resource}" data-filter="level" aria-label="Filtrar por nivel"><option value="">Todos los niveles</option>${[...new Set(cache.programas.map((row) => row.nivel))].map((level) => `<option value="${escapeHtml(level)}" ${level === filters.level ? 'selected' : ''}>${escapeHtml(level)}</option>`).join('')}</select>` : ''}
        ${programFilterResources.has(resource) ? `<select class="filter-select" data-resource="${resource}" data-filter="programId" aria-label="Filtrar por programa"><option value="">Todos los programas</option>${cache.programas.map((program) => `<option value="${escapeHtml(program.id)}" ${String(program.id) === String(filters.programId) ? 'selected' : ''}>${escapeHtml(program.nombre)}</option>`).join('')}</select>` : ''}
        ${courseFilterResources.has(resource) ? `<select class="filter-select" data-resource="${resource}" data-filter="courseId" aria-label="Filtrar por curso"><option value="">Todos los cursos</option>${cache.cursos.map((course) => `<option value="${escapeHtml(course.id)}" ${String(course.id) === String(filters.courseId) ? 'selected' : ''}>${escapeHtml(course.nombre)}</option>`).join('')}</select>` : ''}
        ${cache[resource].some((row) => row.estado !== undefined) ? `<select class="filter-select" data-resource="${resource}" data-filter="status" aria-label="Filtrar por estado"><option value="all">Todos los estados</option>${[...new Set(cache[resource].map((row) => row.estado).filter((value) => value !== undefined).map(String))].map((status) => `<option value="${escapeHtml(status)}" ${status === String(filters.status) ? 'selected' : ''}>${escapeHtml(displayValue(resource, 'estado', status === 'true' ? true : status === 'false' ? false : status))}</option>`).join('')}</select>` : ''}
      </div>`;
    app.innerHTML = `
      ${pageHeading('Gestión SENA · Huila', config.label, `Consulta y administra los registros de ${config.label.toLowerCase()}.`, actions)}
      ${guide}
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
    searchValues.push(...programIds.map((id) => cache.programas?.find((program) => String(program.id) === String(id))?.nombre));
    searchValues.push(cache.cursos?.find((course) => String(course.id) === String(courseId))?.nombre);
    for (const field of config.columns) {
      searchValues.push(displayValue(resource, field, row[field]));
    }
    if (resource === 'instructores') {
      searchValues.push(...(cache.cursos || [])
        .filter((course) => String(course.instructorId) === String(row.id))
        .map((course) => course.nombre));
    }
    const hasProgram = !filters.programId || programIds.some((id) => String(id) === String(filters.programId));
    const hasCourse = !filters.courseId || String(courseId) === String(filters.courseId);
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
    return cache.matriculas?.find((enrollment) => String(enrollment.id) === String(row.matriculaId))?.cursoId;
  }
  return null;
}

function getProgramIds(resource, row) {
  if (resource === 'aprendices' || resource === 'cursos') return row.programaId ? [row.programaId] : [];
  if (resource === 'instructores') {
    return [...new Set((cache.cursos || [])
      .filter((course) => String(course.instructorId) === String(row.id) && course.programaId)
      .map((course) => course.programaId))];
  }
  let learnerId;
  if (resource === 'matriculas') learnerId = row.aprendizId;
  if (resource === 'calificaciones') {
    learnerId = cache.matriculas?.find((enrollment) => String(enrollment.id) === String(row.matriculaId))?.aprendizId;
  }
  const learner = cache.aprendices?.find((record) => String(record.id) === String(learnerId));
  return learner?.programaId ? [learner.programaId] : [];
}

function inputFor(resource, field, value, data) {
  const valueAttr = value === undefined || value === null ? '' : String(value);
  const required = field.required ? ' required' : '';
  const min = field.min !== undefined ? ` min="${field.min}"` : '';
  const max = field.max !== undefined ? ` max="${field.max}"` : '';
  const step = field.step ? ` step="${field.step}"` : '';
  const pattern = field.pattern ? ` pattern="${field.pattern}"` : '';
  const length = field.minLength ? ` minlength="${field.minLength}"` : '';
  let control;
  if (field.type === 'relation') {
    const relatedRows = (data[field.resource] || []).filter((row) =>
      !(resource === 'cursos' && field.key === 'instructorId') ||
      row.estado === true || String(row.id) === String(value));
    const options = relatedRows.map((row) => {
      const title = modules[field.resource].title(row, data);
      return `<option value="${escapeHtml(row.id)}" ${String(value) === String(row.id) ? 'selected' : ''}>${escapeHtml(title)}</option>`;
    }).join('');
    control = `<select id="${field.key}" name="${field.key}"${required}><option value="">Selecciona ${escapeHtml(field.label.toLowerCase())}</option>${options}</select>`;
    if (!relatedRows.length) {
      const instruction = resource === 'cursos' && field.key === 'instructorId'
        ? 'Primero registra o activa un instructor.'
        : `Primero crea un registro en ${modules[field.resource].label}.`;
      control += `<small class="hint">${escapeHtml(instruction)}</small>`;
    }
  } else if (field.type === 'boolean') {
    const selected = value === undefined ? true : Boolean(value);
    control = `<select id="${field.key}" name="${field.key}"${required}><option value="true" ${selected ? 'selected' : ''}>Sí</option><option value="false" ${!selected ? 'selected' : ''}>No</option></select>`;
  } else if (field.options) {
    const optionList = valueAttr && !field.options.includes(valueAttr)
      ? [valueAttr, ...field.options]
      : field.options;
    control = `<select id="${field.key}" name="${field.key}"${required}><option value="">Selecciona una opción</option>${optionList.map((option) => `<option value="${escapeHtml(option)}" ${valueAttr === option ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select>`;
  } else if (field.type === 'textarea') {
    control = `<textarea id="${field.key}" name="${field.key}"${required}>${escapeHtml(valueAttr)}</textarea>`;
  } else {
    const inputType = field.type || 'text';
    const maxDate = inputType === 'date' && field.key === 'fechaNacimiento' ? ` max="${new Date().toISOString().slice(0, 10)}"` : '';
    control = `<input id="${field.key}" name="${field.key}" type="${inputType}" value="${escapeHtml(valueAttr)}"${required}${min}${max}${step}${pattern}${length}${maxDate}>`;
    if (field.key === 'nota') {
      control += `<div class="grade-preview" id="grade-preview" aria-live="polite"></div>`;
    }
  }
  return `<div class="field"><label for="${field.key}">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>${control}${field.hint ? `<small class="hint">${escapeHtml(field.hint)}</small>` : ''}</div>`;
}

function updateGradePreview(rawValue) {
  const preview = document.querySelector('#grade-preview');
  if (!preview) return;
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    preview.className = 'grade-preview';
    preview.textContent = 'Ingresa una nota entre 0.0 y 5.0 para ver la equivalencia local de referencia (A / D).';
    return;
  }
  const num = Number(rawValue);
  if (!Number.isFinite(num) || num < 0 || num > 5) {
    preview.className = 'grade-preview warn';
    preview.textContent = 'La nota debe estar entre 0.0 y 5.0.';
    return;
  }
  if (num >= 3) {
    preview.className = 'grade-preview ok';
    preview.textContent = `Equivalencia local: A (Aprobado) · Nota ${num.toFixed(1)}`;
  } else {
    preview.className = 'grade-preview warn';
    preview.textContent = 'Equivalencia local: D (No Aprobado). Confirma el seguimiento con el instructor.';
  }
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
    if (!id && resource === 'programas') current.estado = false;
    if (!id && resource === 'cursos') current.estado = 'Disponible';
    if (!id && resource === 'matriculas') {
      current.estado = 'Matriculado';
      current.fechaMatricula = new Date().toISOString().slice(0, 10);
    }
    if (!id && resource === 'calificaciones') current.fecha = new Date().toISOString().slice(0, 10);
    const heading = id ? `Editar ${config.singular.toLowerCase()}` : `Crear ${config.singular.toLowerCase()}`;
    const norm = formNormGuides[resource];
    const normCard = norm
      ? `<section class="form-norm-card"><h2>${escapeHtml(norm.title)}</h2><ul>${norm.rules.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul></section>`
      : '';
    app.innerHTML = `
      <a class="back-link" href="/${resource}" data-link>← Volver a ${config.label.toLowerCase()}</a>
      ${pageHeading('Formulario de gestión', heading, id ? 'Actualiza los datos verificados y guarda los cambios.' : 'Completa los campos obligatorios (*) con información verificada.')}
      ${normCard}
      <div class="form-advisory" role="note"><strong>Alcance:</strong> las reglas de esta pantalla son validaciones del aplicativo y una guía de captura; no reemplazan el Reglamento del Aprendiz, la ficha del programa ni los procedimientos oficiales del SENA.</div>
      <form class="form-panel" id="record-form" data-resource="${resource}" data-id="${escapeHtml(id || '')}">
        <div class="form-grid">${config.fields.map((field) => {
          const value = current[field.key];
          const full = field.type === 'textarea' || ['correo', 'descripcion', 'observacion'].includes(field.key);
          return inputFor(resource, field, value, cache).replace('class="field"', `class="field${full ? ' full' : ''}"`);
        }).join('')}</div>
        <div class="form-actions"><button class="btn" type="submit">${id ? 'Guardar cambios' : 'Crear registro'}</button>${linkButton(`/${resource}`, 'Cancelar', true)}</div>
      </form>`;
    if (resource === 'calificaciones') updateGradePreview(current.nota ?? '');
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
    const actions = `${linkButton(`/${resource}/${encodeURIComponent(id)}/editar`, 'Editar')}<button class="btn danger" data-delete="${escapeHtml(row.id)}">Eliminar</button>`;
    app.innerHTML = `
      <a class="back-link" href="/${resource}" data-link>← Volver a ${config.label.toLowerCase()}</a>
      ${pageHeading(config.label, config.title(row, cache), 'Detalle del registro y su estado en el sistema SENA.', actions)}
      <section class="detail-panel"><dl class="detail-grid">
        ${config.fields.map((field) => {
          const content = resource === 'calificaciones' && field.key === 'nota'
            ? formatGradePill(row[field.key])
            : escapeHtml(displayValue(resource, field.key, row[field.key]));
          return `<div class="detail-item"><dt>${escapeHtml(field.label)}</dt><dd>${content}</dd></div>`;
        }).join('')}
        <div class="detail-item"><dt>Identificador</dt><dd>${escapeHtml(row.id)}</dd></div>
      </dl></section>`;
  } catch (error) {
    app.innerHTML = `<section class="error-panel"><strong>No se pudo cargar el detalle.</strong><p>${escapeHtml(error.message)}</p>${linkButton(`/${resource}`, 'Volver al listado', true)}</section>`;
  }
}

async function loadManualText(manualId) {
  const doc = manualDocs.find((item) => item.id === manualId) || manualDocs[0];
  rulesState.selectedManual = doc.id;
  rulesState.manualText = 'Cargando documento anexo...';
  renderRulesContent();
  try {
    const response = await fetch(doc.path);
    if (!response.ok) throw new Error(`No se pudo cargar el manual (${response.status}).`);
    rulesState.manualText = await response.text();
  } catch (error) {
    rulesState.manualText = `No fue posible abrir la vista previa del archivo (${error.message}). Usa el botón de descarga directa.`;
  }
  renderRulesContent();
}

function renderMarkdownSimple(markdown) {
  const lines = String(markdown || '').split(/\r?\n/);
  const html = [];
  let inList = false;
  const closeList = () => {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  };
  const inlineFormat = (text) => escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }
    if (line === '---') {
      closeList();
      html.push('<hr>');
    } else if (line.startsWith('### ')) {
      closeList();
      html.push(`<h3>${inlineFormat(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      closeList();
      html.push(`<h2>${inlineFormat(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      closeList();
      html.push(`<h1>${inlineFormat(line.slice(2))}</h1>`);
    } else if (line.startsWith('> ')) {
      closeList();
      html.push(`<blockquote>${inlineFormat(line.slice(2))}</blockquote>`);
    } else if (/^([-*]|\d+\.)\s+/.test(line)) {
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${inlineFormat(line.replace(/^([-*]|\d+\.)\s+/, ''))}</li>`);
    } else if (line.startsWith('|')) {
      closeList();
      if (!/^\|[\s:-]+\|$/.test(line.replace(/[^|:\-\s]/g, ''))) {
        const cells = line.split('|').slice(1, -1).map((c) => inlineFormat(c.trim()));
        if (cells.length) html.push(`<p>${cells.join(' · ')}</p>`);
      }
    } else {
      closeList();
      html.push(`<p>${inlineFormat(line)}</p>`);
    }
  }
  closeList();
  return html.join('');
}

function renderRulesAndManuals() {
  const tabParam = new URLSearchParams(location.search).get('tab');
  if (tabParam && ['reglamento', 'aprendices', 'manuales'].includes(tabParam)) {
    rulesState.tab = tabParam;
  }
  app.innerHTML = `
    <a class="back-link" href="/" data-link>← Volver al inicio</a>
    <section class="rules-hero">
      <div>
        <div class="hero-badge">Normativa SENA · Regional Huila</div>
        <h1>Reglas y Manuales SENA</h1>
        <p>Consulta una guía práctica sobre el Reglamento del Aprendiz (Acuerdo 009 de 2024), la ruta de ingreso y los manuales descargables en PDF.</p>
      </div>
      <div class="heading-actions">
        ${linkButton('/aprendices/nuevo', 'Registrar aprendiz', 'primary-hero')}
      </div>
    </section>
    <div class="rules-highlights">
      <div class="highlight-box"><strong>Planes de mejoramiento</strong><span>Consulta con el instructor y el centro los pasos y plazos aplicables al caso.</span></div>
      <div class="highlight-box"><strong>Etapa productiva</strong><span>Confirma con tu centro las alternativas habilitadas y los requisitos de tu programa.</span></div>
      <div class="highlight-box"><strong>Equivalencia del aplicativo</strong><span>La etiqueta A/D y la escala numérica son referencias locales; sigue los criterios oficiales del resultado.</span></div>
    </div>
    <div class="catalog-notice" role="note"><strong>Nota de consulta:</strong> este contenido resume material de orientación del proyecto. Para decisiones académicas, verifica el texto oficial vigente, la ficha y los procedimientos de tu centro SENA.</div>
    <div class="rules-tabs" role="tablist" aria-label="Secciones normativas SENA">
      <button class="chip" type="button" data-rules-tab="reglamento" aria-pressed="${rulesState.tab === 'reglamento'}">Reglamento (Acuerdo 009/2024)</button>
      <button class="chip" type="button" data-rules-tab="aprendices" aria-pressed="${rulesState.tab === 'aprendices'}">Nuevos Aprendices y Formaciones</button>
      <button class="chip" type="button" data-rules-tab="manuales" aria-pressed="${rulesState.tab === 'manuales'}">Manuales Anexos (PDF)</button>
    </div>
    ${rulesState.tab !== 'manuales' ? `<div class="toolbar"><input class="search-input" type="search" id="rules-search" placeholder="Buscar regla SENA (ej. etapa productiva, plan de mejoramiento, deserción, aplazamiento)..." value="${escapeHtml(rulesState.search)}" aria-label="Buscar en reglas SENA"></div>` : ''}
    <div id="rules-content"></div>`;
  if (rulesState.tab === 'manuales' && !rulesState.manualText) {
    loadManualText(rulesState.selectedManual);
    return;
  }
  renderRulesContent();
}

function renderRulesContent() {
  const container = document.querySelector('#rules-content');
  if (!container) return;

  if (rulesState.tab === 'manuales') {
    const selected = manualDocs.find((item) => item.id === rulesState.selectedManual) || manualDocs[0];
    container.innerHTML = `
      <div class="info-banner">
        <span><b>¿Cómo usar los manuales?</b> 1) Elige un documento. 2) Pulsa <b>Leer aquí</b> para consultar la guía en pantalla. 3) Usa <b>Descargar PDF</b> para guardarlo o <b>Abrir PDF</b> para leerlo con el visor de tu dispositivo.</span>
      </div>
      <div class="manual-disclaimer"><strong>Ten en cuenta:</strong> las guías de esta aplicación son material de orientación. El PDF se descarga sin iniciar sesión; confirma siempre la versión vigente de la normativa en los canales oficiales del SENA.</div>
      <div class="rules-grid">
        ${manualDocs.map((doc) => `
          <article class="guide-card">
            <span class="guide-tag">${escapeHtml(doc.audience)}</span>
            <h3>${escapeHtml(doc.title)}</h3>
            <p>${escapeHtml(doc.description)}</p>
            <div class="heading-actions" style="margin-top:14px">
              <a class="btn" href="${doc.pdfPath}" download="${escapeHtml(doc.pdfFilename)}">Descargar manual en PDF</a>
              <button class="btn${doc.id === selected.id ? ' navy' : ' secondary'}" type="button" data-open-manual="${escapeHtml(doc.id)}">Leer aquí</button>
              <a class="btn secondary" href="${doc.pdfPath}" target="_blank" rel="noopener">Abrir PDF ↗</a>
            </div>
          </article>
        `).join('')}
      </div>
      <section class="manual-viewer">
        <div class="page-heading" style="margin-bottom:8px">
          <div>
            <div class="eyebrow">Lectura en línea del documento</div>
            <h2 style="margin-bottom:4px">${escapeHtml(selected.title)}</h2>
          </div>
          <a class="btn" href="${selected.pdfPath}" download="${escapeHtml(selected.pdfFilename)}">Descargar PDF ↓</a>
        </div>
        <div class="manual-body">${renderMarkdownSimple(rulesState.manualText || 'Selecciona un manual para visualizarlo.')}</div>
      </section>`;
    return;
  }

  const query = normalize(rulesState.search.trim());
  const cards = (senaRulesSections[rulesState.tab] || []).filter((card) => {
    if (!query) return true;
    return [card.tag, card.title, card.body, ...card.items].some((text) => normalize(text).includes(query));
  });

  container.innerHTML = cards.length ? `
      <div class="rules-grid">
        ${cards.map((card) => `
          <article class="guide-card">
            <span class="guide-tag">${escapeHtml(card.tag)}</span>
            <h3>${escapeHtml(card.title)}</h3>
            <p>${escapeHtml(card.body)}</p>
            <ul>${card.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          </article>
        `).join('')}
      </div>` : '<div class="empty"><strong>Sin coincidencias</strong>Prueba con otra palabra clave como "lectiva", "productiva" o "nota".</div>';
}

function route() {
  const parts = location.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  setActiveNav();
  if (!parts.length) return renderHome();
  if (parts[0] === 'reglamento' && parts.length === 1) return renderRulesAndManuals();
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
  const tabButton = event.target.closest('[data-rules-tab]');
  if (tabButton) {
    rulesState.tab = tabButton.dataset.rulesTab;
    history.replaceState({}, '', `/reglamento?tab=${encodeURIComponent(rulesState.tab)}`);
    renderRulesAndManuals();
    return;
  }
  const openManualButton = event.target.closest('[data-open-manual]');
  if (openManualButton) {
    loadManualText(openManualButton.dataset.openManual);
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
  if (event.target.id === 'rules-search') {
    rulesState.search = event.target.value;
    renderRulesContent();
  }
  if (event.target.id === 'nota') {
    updateGradePreview(event.target.value);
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
