import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { resources } from './validation.js';

const uniqueFields = {
  programas: ['codigo'],
  aprendices: ['documento', 'correo'],
  instructores: ['documento', 'correo'],
};

const deleteRules = [
  { parent: 'programas', child: 'aprendices', field: 'programaId', action: 'set-null' },
  { parent: 'programas', child: 'cursos', field: 'programaId', action: 'restrict' },
  { parent: 'instructores', child: 'cursos', field: 'instructorId', action: 'restrict' },
  { parent: 'aprendices', child: 'matriculas', field: 'aprendizId', action: 'restrict' },
  { parent: 'cursos', child: 'matriculas', field: 'cursoId', action: 'restrict' },
  { parent: 'matriculas', child: 'calificaciones', field: 'matriculaId', action: 'restrict' },
];

export class StoreError extends Error {
  constructor(message, status = 409) {
    super(message);
    this.status = status;
  }
}

export class JsonStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = null;
    this.writeQueue = Promise.resolve();
  }

  async initialize() {
    const content = await readFile(this.filePath, 'utf8');
    const data = JSON.parse(content);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('message.json debe contener un objeto JSON.');
    }
    for (const resource of Object.keys(resources)) {
      if (!Array.isArray(data[resource])) {
        throw new Error(`message.json debe contener una lista "${resource}".`);
      }
    }
    this.data = data;
  }

  async list(resource) {
    this.assertReady(resource);
    return structuredClone(this.data[resource]);
  }

  async get(resource, id) {
    this.assertReady(resource);
    const record = this.data[resource].find((item) => String(item.id) === String(id));
    return record ? structuredClone(record) : null;
  }

  async create(resource, fields) {
    this.assertReady(resource);
    return this.mutate((data) => {
      this.assertReferences(data, resource, fields);
      this.assertUnique(data, resource, fields);
      const lastId = data[resource].reduce((maxId, record) => {
        const id = Number(record.id);
        return Number.isSafeInteger(id) ? Math.max(maxId, id) : maxId;
      }, 0);
      const id = lastId + 1;
      const record = { id, ...fields };
      data[resource].push(record);
      return record;
    });
  }

  async update(resource, id, fields) {
    this.assertReady(resource);
    return this.mutate((data) => {
      const record = data[resource].find((item) => String(item.id) === String(id));
      if (!record) return null;
      const updated = { ...record, ...fields };
      this.assertReferences(data, resource, updated, record);
      this.assertUnique(data, resource, updated, id);
      Object.assign(record, fields);
      return updated;
    });
  }

  async delete(resource, id) {
    this.assertReady(resource);
    return this.mutate((data) => {
      const index = data[resource].findIndex((item) => String(item.id) === String(id));
      if (index === -1) return false;
      const record = data[resource][index];
      for (const rule of deleteRules.filter((item) => item.parent === resource)) {
        const children = data[rule.child].filter(
          (item) => String(item[rule.field]) === String(record.id),
        );
        if (!children.length) continue;
        if (rule.action === 'restrict') {
          throw new StoreError('No se puede eliminar el registro porque está relacionado con otros registros.');
        }
        for (const child of children) child[rule.field] = null;
      }
      data[resource].splice(index, 1);
      return true;
    });
  }

  assertReady(resource) {
    if (!Object.hasOwn(resources, resource)) throw new Error(`Recurso no válido: ${resource}.`);
    if (!this.data) throw new Error('El almacenamiento JSON no se ha inicializado.');
  }

  assertReferences(data, resource, fields, previous = null) {
    const definition = resources[resource];
    for (const [field, kind] of Object.entries(definition.fields)) {
      if (!kind.startsWith('relation') || fields[field] === null || fields[field] === undefined) continue;
      const target = field === 'programaId' ? 'programas'
        : field === 'instructorId' ? 'instructores'
          : field === 'aprendizId' ? 'aprendices'
            : field === 'cursoId' ? 'cursos'
              : field === 'matriculaId' ? 'matriculas'
                : null;
      const relatedRecord = target && data[target].find((record) => String(record.id) === String(fields[field]));
      if (target && !relatedRecord) {
        throw new StoreError(`El registro relacionado para "${field}" no existe.`);
      }
      if (resource === 'cursos' && field === 'instructorId' && relatedRecord.estado !== true &&
          (!previous || String(previous.instructorId) !== String(fields[field]))) {
        throw new StoreError('Solo se pueden asignar instructores activos a cursos nuevos o reasignados.');
      }
    }
  }

  assertUnique(data, resource, fields, excludedId = null) {
    const fieldsToCheck = uniqueFields[resource] || [];
    for (const field of fieldsToCheck) {
      if (data[resource].some((record) =>
        String(record.id) !== String(excludedId) &&
        String(record[field]).toLocaleLowerCase() === String(fields[field]).toLocaleLowerCase())) {
        throw new StoreError(`Ya existe un registro con "${field}" "${fields[field]}".`);
      }
    }
    if (resource === 'matriculas' && data.matriculas.some((record) =>
      String(record.id) !== String(excludedId) &&
      String(record.aprendizId) === String(fields.aprendizId) &&
      String(record.cursoId) === String(fields.cursoId))) {
      throw new StoreError('El aprendiz ya está matriculado en este curso.');
    }
  }

  mutate(change) {
    const operation = this.writeQueue.then(async () => {
      const next = structuredClone(this.data);
      const result = change(next);
      const temporaryPath = `${this.filePath}.${randomUUID()}.tmp`;
      await mkdir(path.dirname(this.filePath), { recursive: true });
      try {
        await writeFile(temporaryPath, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
        await rename(temporaryPath, this.filePath);
      } finally {
        await rm(temporaryPath, { force: true });
      }
      this.data = next;
      return structuredClone(result);
    });
    this.writeQueue = operation.catch(() => {});
    return operation;
  }
}
