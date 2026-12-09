import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { JsonStore, StoreError } from '../src/json-store.js';

const temporaryDirectories = [];

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) =>
    rm(directory, { recursive: true, force: true })));
});

async function createStore(data) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'formacion-json-'));
  temporaryDirectories.push(directory);
  const filePath = path.join(directory, 'message.json');
  await writeFile(filePath, JSON.stringify(data), 'utf8');
  const store = new JsonStore(filePath);
  await store.initialize();
  return { store, filePath };
}

function emptyData() {
  return {
    programas: [],
    aprendices: [],
    instructores: [],
    cursos: [],
    matriculas: [],
    calificaciones: [],
  };
}

test('persists new records and makes them available after restarting the store', async () => {
  const data = emptyData();
  data.programas.push({ id: 1, nombre: 'Software', codigo: 'SW', nivel: 'Tecnólogo', duracion: 24, estado: true });
  const { store, filePath } = await createStore(data);

  const created = await store.create('programas', {
    nombre: 'Datos', codigo: 'DA', nivel: 'Técnico', duracion: 12, estado: true,
  });
  const restartedStore = new JsonStore(filePath);
  await restartedStore.initialize();

  assert.equal(created.id, 2);
  assert.equal((await restartedStore.get('programas', '2')).nombre, 'Datos');
  assert.equal(JSON.parse(await readFile(filePath, 'utf8')).programas.length, 2);
});

test('validates references, prevents duplicates, and nulls optional links on delete', async () => {
  const data = emptyData();
  data.programas.push({ id: 1, nombre: 'Software', codigo: 'SW', nivel: 'Tecnólogo', duracion: 24, estado: true });
  data.instructores.push({
    id: 1, documento: '12345678', nombres: 'Perfil', apellidos: 'Inactivo',
    correo: 'inactive@example.com', especialidad: 'Desarrollo', estado: false,
  });
  const { store } = await createStore(data);

  await assert.rejects(
    store.create('programas', { nombre: 'Otro', codigo: 'SW', nivel: 'Técnico', duracion: 12, estado: true }),
    StoreError,
  );
  await assert.rejects(
    store.create('programas', { nombre: 'Otro', codigo: 'sw', nivel: 'Técnico', duracion: 12, estado: true }),
    StoreError,
  );
  await assert.rejects(
    store.create('aprendices', {
      documento: '12345678', nombres: 'Ana', apellidos: 'Díaz', correo: 'ana@example.com',
      telefono: '3001234567', fechaNacimiento: '2000-02-29', ciudad: 'Neiva', programaId: '404', estado: 'Activo',
    }),
    StoreError,
  );
  await assert.rejects(
    store.create('cursos', {
      nombre: 'Java', descripcion: '', horas: 60, instructorId: '1', programaId: '1', estado: 'Disponible',
    }),
    /instructores activos/,
  );
  await store.create('aprendices', {
    documento: '12345678', nombres: 'Ana', apellidos: 'Díaz', correo: 'ana@example.com',
    telefono: '3001234567', fechaNacimiento: '2000-02-29', ciudad: 'Neiva', programaId: '1', estado: 'Activo',
  });
  await assert.rejects(
    store.create('aprendices', {
      documento: '87654321', nombres: 'Otra', apellidos: 'Persona', correo: 'ANA@EXAMPLE.COM',
      telefono: '3001234568', fechaNacimiento: '2000-02-29', ciudad: 'Neiva', programaId: '1', estado: 'Activo',
    }),
    StoreError,
  );

  assert.equal(await store.delete('programas', '1'), true);
  assert.equal((await store.get('aprendices', '1')).programaId, null);
});
