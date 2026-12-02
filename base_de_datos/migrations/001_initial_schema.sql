CREATE TABLE IF NOT EXISTS "programas" (
  "id" TEXT PRIMARY KEY,
  "nombre" TEXT NOT NULL,
  "codigo" TEXT NOT NULL UNIQUE,
  "nivel" TEXT NOT NULL,
  "duracion" INTEGER NOT NULL CHECK ("duracion" > 0),
  "estado" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "instructores" (
  "id" TEXT PRIMARY KEY,
  "documento" TEXT NOT NULL UNIQUE,
  "nombres" TEXT NOT NULL,
  "apellidos" TEXT NOT NULL,
  "correo" TEXT NOT NULL UNIQUE,
  "especialidad" TEXT NOT NULL,
  "estado" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "aprendices" (
  "id" TEXT PRIMARY KEY,
  "documento" TEXT NOT NULL UNIQUE,
  "nombres" TEXT NOT NULL,
  "apellidos" TEXT NOT NULL,
  "correo" TEXT NOT NULL UNIQUE,
  "telefono" TEXT NOT NULL,
  "fechaNacimiento" DATE NOT NULL,
  "ciudad" TEXT NOT NULL,
  "programaId" TEXT REFERENCES "programas" ("id") ON DELETE SET NULL,
  "estado" TEXT NOT NULL DEFAULT 'Activo',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "cursos" (
  "id" TEXT PRIMARY KEY,
  "nombre" TEXT NOT NULL,
  "descripcion" TEXT NOT NULL DEFAULT '',
  "horas" INTEGER NOT NULL CHECK ("horas" > 0),
  "instructorId" TEXT NOT NULL REFERENCES "instructores" ("id") ON DELETE RESTRICT,
  "estado" TEXT NOT NULL DEFAULT 'Disponible',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "matriculas" (
  "id" TEXT PRIMARY KEY,
  "aprendizId" TEXT NOT NULL REFERENCES "aprendices" ("id") ON DELETE RESTRICT,
  "cursoId" TEXT NOT NULL REFERENCES "cursos" ("id") ON DELETE RESTRICT,
  "fechaMatricula" DATE NOT NULL,
  "estado" TEXT NOT NULL DEFAULT 'Matriculado',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE ("aprendizId", "cursoId")
);

CREATE TABLE IF NOT EXISTS "calificaciones" (
  "id" TEXT PRIMARY KEY,
  "matriculaId" TEXT NOT NULL REFERENCES "matriculas" ("id") ON DELETE RESTRICT,
  "nota" NUMERIC(3, 1) NOT NULL CHECK ("nota" >= 0 AND "nota" <= 5),
  "observacion" TEXT NOT NULL DEFAULT '',
  "fecha" DATE NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_aprendices_programaId" ON "aprendices" ("programaId");
CREATE INDEX IF NOT EXISTS "idx_cursos_instructorId" ON "cursos" ("instructorId");
CREATE INDEX IF NOT EXISTS "idx_matriculas_aprendizId" ON "matriculas" ("aprendizId");
CREATE INDEX IF NOT EXISTS "idx_matriculas_cursoId" ON "matriculas" ("cursoId");
CREATE INDEX IF NOT EXISTS "idx_calificaciones_matriculaId" ON "calificaciones" ("matriculaId");
