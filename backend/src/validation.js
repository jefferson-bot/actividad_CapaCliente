export const resources = {
  programas: {
    fields: { nombre: 'text', codigo: 'text', nivel: 'text', duracion: 'number', estado: 'boolean' },
    required: ['nombre', 'codigo', 'nivel', 'duracion'],
  },
  aprendices: {
    fields: {
      documento: 'text', nombres: 'text', apellidos: 'text', correo: 'email',
      telefono: 'text', fechaNacimiento: 'date', ciudad: 'text', programaId: 'relation?', estado: 'text',
    },
    required: ['documento', 'nombres', 'apellidos', 'correo', 'telefono', 'fechaNacimiento', 'ciudad', 'estado'],
  },
  instructores: {
    fields: {
      documento: 'text', nombres: 'text', apellidos: 'text', correo: 'email',
      especialidad: 'text', estado: 'boolean',
    },
    required: ['documento', 'nombres', 'apellidos', 'correo', 'especialidad'],
  },
  cursos: {
    fields: {
      nombre: 'text', descripcion: 'text', horas: 'number',
      instructorId: 'relation', programaId: 'relation', estado: 'text',
    },
    required: ['nombre', 'horas', 'instructorId', 'programaId', 'estado'],
  },
  matriculas: {
    fields: {
      aprendizId: 'relation', cursoId: 'relation', fechaMatricula: 'date', estado: 'text',
    },
    required: ['aprendizId', 'cursoId', 'fechaMatricula', 'estado'],
  },
  calificaciones: {
    fields: { matriculaId: 'relation', nota: 'grade', observacion: 'text', fecha: 'date' },
    required: ['matriculaId', 'nota', 'fecha'],
  },
};

export function validate(resource, body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'El cuerpo debe ser un objeto JSON.' };
  }
  const definition = resources[resource];
  const unknown = Object.keys(body).filter((key) => key !== 'id' && !definition.fields[key]);
  if (unknown.length) return { error: `Campos no permitidos: ${unknown.join(', ')}.` };
  for (const key of definition.required) {
    const value = body[key];
    if (!partial && (value === undefined || value === null || (typeof value === 'string' && !value.trim()))) {
      return { error: `El campo "${key}" es obligatorio.` };
    }
  }

  const data = {};
  for (const [key, kind] of Object.entries(definition.fields)) {
    if (body[key] === undefined) continue;
    const value = body[key];
    if (value === null || value === '') {
      if (kind.endsWith('?')) {
        data[key] = null;
        continue;
      }
      return { error: `El campo "${key}" no puede estar vacío.` };
    }
    if (kind === 'number' || kind === 'grade') {
      const number = Number(value);
      if (!Number.isFinite(number) || (kind === 'number' && number <= 0) ||
          (kind === 'grade' && (number < 0 || number > 5))) {
        return { error: `El valor de "${key}" no es válido.` };
      }
      data[key] = number;
    } else if (kind === 'boolean') {
      if (value !== true && value !== false && value !== 'true' && value !== 'false') {
        return { error: `El campo "${key}" debe ser booleano.` };
      }
      data[key] = value === true || value === 'true';
    } else if (kind === 'date') {
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
          Number.isNaN(Date.parse(`${value}T00:00:00Z`)) ||
          new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value) {
        return { error: `El campo "${key}" debe tener formato YYYY-MM-DD.` };
      }
      data[key] = value;
    } else if (kind === 'email') {
      if (typeof value !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return { error: `El campo "${key}" debe ser un correo válido.` };
      }
      data[key] = value.trim().toLowerCase();
    } else if (kind.startsWith('relation')) {
      data[key] = String(value).trim();
    } else if (typeof value === 'string') {
      data[key] = value.trim();
    } else {
      return { error: `El campo "${key}" debe ser texto.` };
    }
  }
  if (['aprendices', 'instructores'].includes(resource) &&
      data.documento !== undefined && !/^\d{6,12}$/.test(data.documento)) {
    return { error: 'El documento debe contener entre 6 y 12 dígitos, sin espacios ni separadores.' };
  }
  if (resource === 'aprendices') {
    if (data.telefono !== undefined && !/^\d{10}$/.test(data.telefono)) {
      return { error: 'El teléfono celular debe contener exactamente 10 dígitos.' };
    }
    if (data.fechaNacimiento !== undefined &&
        data.fechaNacimiento > new Date().toISOString().slice(0, 10)) {
      return { error: 'La fecha de nacimiento no puede ser futura.' };
    }
  }
  return { data };
}
