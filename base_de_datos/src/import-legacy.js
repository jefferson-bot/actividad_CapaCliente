import dotenv from 'dotenv';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { migrate } from './migrations.js';

const { Client } = pg;
const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(here, '../.env') });
const input = path.resolve(here, '..', process.env.LEGACY_JSON || 'legacy/message.json');
const resources = [
  ['programas', ['nombre', 'codigo', 'nivel', 'duracion', 'estado']],
  ['instructores', ['documento', 'nombres', 'apellidos', 'correo', 'especialidad', 'estado']],
  ['aprendices', ['documento', 'nombres', 'apellidos', 'correo', 'telefono', 'fechaNacimiento', 'ciudad', 'programaId', 'estado']],
  ['cursos', ['nombre', 'descripcion', 'horas', 'instructorId', 'programaId', 'estado']],
  ['matriculas', ['aprendizId', 'cursoId', 'fechaMatricula', 'estado']],
  ['calificaciones', ['matriculaId', 'nota', 'observacion', 'fecha']],
];

function normalized(resource, record) {
  const value = { id: String(record.id), ...record };
  for (const field of ['programaId', 'instructorId', 'aprendizId', 'cursoId', 'matriculaId']) {
    if (value[field] !== undefined && value[field] !== null) value[field] = String(value[field]);
  }
  if (resource === 'instructores' && typeof value.estado === 'string') {
    value.estado = value.estado.toLowerCase() === 'true';
  }
  return value;
}

if (!process.env.DATABASE_URL) {
  throw new Error('Falta DATABASE_URL; revisa base_de_datos/.env.example.');
}

const legacy = JSON.parse(await readFile(input, 'utf8'));
const client = new Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  await migrate(client);
  await client.query('BEGIN');
  for (const [table, fields] of resources) {
    for (const record of legacy[table] || []) {
      const value = normalized(table, record);
      const columns = ['id', ...fields].filter((key) => value[key] !== undefined);
      const quotedColumns = columns.map((key) => `"${key}"`).join(', ');
      const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ');
      const updates = columns
        .filter((key) => key !== 'id')
        .map((key) => `"${key}" = EXCLUDED."${key}"`)
        .join(', ');
      await client.query(
        `INSERT INTO "${table}" (${quotedColumns}) VALUES (${placeholders})
         ON CONFLICT ("id") DO UPDATE SET ${updates || '"id" = EXCLUDED."id"'}`,
        columns.map((key) => value[key]),
      );
    }
  }
  await client.query('COMMIT');
  console.log(`Datos importados desde ${input}`);
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  await client.end();
}
