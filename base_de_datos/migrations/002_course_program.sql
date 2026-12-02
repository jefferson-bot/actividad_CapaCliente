ALTER TABLE "cursos"
  ADD COLUMN "programaId" TEXT REFERENCES "programas" ("id") ON DELETE RESTRICT;

CREATE INDEX "idx_cursos_programaId" ON "cursos" ("programaId");
