import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/validation.js';

test('accepts a complete program and normalizes its types', () => {
  const result = validate('programas', {
    nombre: '  Desarrollo web ', codigo: 'DW', nivel: 'Técnico', duracion: '12', estado: 'false',
  });
  assert.deepEqual(result, {
    data: { nombre: 'Desarrollo web', codigo: 'DW', nivel: 'Técnico', duracion: 12, estado: false },
  });
});

test('rejects duplicate or unknown input fields before database access', () => {
  assert.match(validate('programas', { nombre: '   ', codigo: 'DW', nivel: 'Técnico', duracion: 12 }).error, /obligatorio/);
  assert.match(validate('programas', { nombre: 'Web', codigo: 'DW', nivel: 'Técnico', duracion: 12, extra: true }).error, /no permitidos/);
});

test('allows an apprentice without a program but validates dates and email', () => {
  const apprentice = {
    documento: '12345678', nombres: 'Ana', apellidos: 'Díaz', correo: 'ana@example.com',
    telefono: '3001234567', fechaNacimiento: '2000-02-29', ciudad: 'Neiva', programaId: '', estado: 'Activo',
  };
  assert.equal(validate('aprendices', apprentice).data.programaId, null);
  assert.match(validate('aprendices', { ...apprentice, fechaNacimiento: '2025-02-29' }).error, /YYYY-MM-DD/);
  assert.match(validate('aprendices', { ...apprentice, correo: 'correo-invalido' }).error, /correo válido/);
  assert.equal(validate('aprendices', apprentice).data.correo, 'ana@example.com');
  assert.match(validate('aprendices', { ...apprentice, documento: '123-456' }).error, /documento.*6 y 12 dígitos/i);
  assert.match(validate('aprendices', { ...apprentice, telefono: '300123456' }).error, /10 dígitos/);
  assert.match(validate('aprendices', { ...apprentice, fechaNacimiento: '2999-01-01' }).error, /no puede ser futura/);
});

test('limits grades and requires related enrollment identifiers', () => {
  assert.deepEqual(validate('calificaciones', { matriculaId: 'm-1', nota: 0, fecha: '2026-02-28' }).data.nota, 0);
  assert.match(validate('calificaciones', { matriculaId: 'm-1', nota: 5.1, fecha: '2026-02-28' }).error, /nota/);
  assert.match(validate('matriculas', { aprendizId: '', cursoId: 'c-1', fechaMatricula: '2026-01-01', estado: 'Matriculado' }).error, /aprendizId/);
  assert.equal(validate('cursos', {
    nombre: 'Java', horas: 60, instructorId: 'i-1', programaId: 'p-1', estado: 'Disponible',
  }).data.programaId, 'p-1');
  assert.match(validate('cursos', { nombre: 'Java', horas: 60, instructorId: 'i-1', estado: 'Disponible' }).error, /programaId/);
});
