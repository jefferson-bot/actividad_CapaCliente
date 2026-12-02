import dotenv from 'dotenv';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JsonStore, StoreError } from './json-store.js';
import { resources, validate } from './validation.js';

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(here, '../.env') });

const app = express();
const port = Number(process.env.PORT);
const messageFile = process.env.MESSAGE_FILE
  ? path.resolve(here, '..', process.env.MESSAGE_FILE)
  : path.resolve(here, '../data/message.json');
const store = new JsonStore(messageFile);
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5500,http://localhost:8080,http://127.0.0.1:5173,http://127.0.0.1:8080')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);

app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

function sendError(error, res) {
  if (error instanceof StoreError) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: 'Error interno al consultar message.json.' });
}

function publicRecord(record) {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => [
    key,
    (key === 'id' || key.endsWith('Id')) && value !== null && value !== undefined
      ? String(value)
      : value,
  ]));
}

app.get('/health', async (_req, res) => {
  try {
    await store.list('programas');
    res.json({ status: 'ok' });
  } catch (error) {
    console.error(error);
    res.status(503).json({ status: 'unavailable', error: 'Archivo de datos no disponible.' });
  }
});

for (const resource of Object.keys(resources)) {
  app.get(`/${resource}`, async (_req, res) => {
    try {
      res.json((await store.list(resource)).map(publicRecord));
    } catch (error) {
      sendError(error, res);
    }
  });

  app.post(`/${resource}`, async (req, res) => {
    const result = validate(resource, req.body);
    if (result.error) return res.status(400).json(result);
    try {
      res.status(201).json(publicRecord(await store.create(resource, result.data)));
    } catch (error) {
      sendError(error, res);
    }
  });

  app.get(`/${resource}/:id`, async (req, res) => {
    try {
      const record = await store.get(resource, req.params.id);
      if (!record) return res.status(404).json({ error: 'Registro no encontrado.' });
      res.json(publicRecord(record));
    } catch (error) {
      sendError(error, res);
    }
  });

  for (const method of ['put', 'patch']) {
    app[method](`/${resource}/:id`, async (req, res) => {
      const result = validate(resource, req.body, method === 'patch');
      if (result.error) return res.status(400).json(result);
      if (!Object.keys(result.data).length) {
        return res.status(400).json({ error: 'Envía al menos un campo para actualizar.' });
      }
      try {
        const record = await store.update(resource, req.params.id, result.data);
        if (!record) return res.status(404).json({ error: 'Registro no encontrado.' });
        res.json(publicRecord(record));
      } catch (error) {
        sendError(error, res);
      }
    });
  }

  app.delete(`/${resource}/:id`, async (req, res) => {
    try {
      const deleted = await store.delete(resource, req.params.id);
      if (!deleted) return res.status(404).json({ error: 'Registro no encontrado.' });
      res.sendStatus(204);
    } catch (error) {
      sendError(error, res);
    }
  });
}

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));

async function start() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT debe ser un puerto válido; revisa backend/.env.example.');
  }
  await store.initialize();
  app.listen(port, () => console.log(`API disponible en http://localhost:${port}`));
}

start().catch((error) => {
  console.error('No se pudo iniciar la API:', error);
  process.exitCode = 1;
});
