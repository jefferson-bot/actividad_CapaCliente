# Formación Huila

Aplicación web de ejemplo para organizar información académica de programas, aprendices, instructores, cursos, matrículas y calificaciones. Incluye una interfaz adaptable a móvil, una API REST en Node.js y un almacenamiento JSON local.

> **Alcance y uso responsable:** este proyecto es una herramienta demostrativa, no un sistema oficial del SENA ni una integración con SOFIA Plus o Zajuna. La oferta, los cupos y las convocatorias cambian según el centro y la fecha; confirma siempre la información en los canales oficiales. Las validaciones y equivalencias descritas aquí son reglas de esta aplicación, no sustituyen el Reglamento del Aprendiz, la ficha del programa ni los procedimientos del centro. Los registros iniciales son ejemplos; no uses datos personales reales en una instalación pública sin implementar autenticación, permisos, protección de datos, copias de seguridad y controles de seguridad.

## Contenido

1. [Qué puedes hacer](#qué-puedes-hacer)
2. [Tecnologías y arquitectura](#tecnologías-y-arquitectura)
3. [Estructura del proyecto](#estructura-del-proyecto)
4. [Requisitos](#requisitos)
5. [Inicio rápido con Docker](#inicio-rápido-con-docker)
6. [Ejecución local para desarrollo](#ejecución-local-para-desarrollo)
7. [Cómo funciona cada módulo](#cómo-funciona-cada-módulo)
8. [API y reglas de datos](#api-y-reglas-de-datos)
9. [Manuales y recursos](#manuales-y-recursos)
10. [Pruebas, compilación y solución de problemas](#pruebas-compilación-y-solución-de-problemas)
11. [Base de datos PostgreSQL opcional](#base-de-datos-postgresql-opcional)

## Qué puedes hacer

| Módulo | Funciones principales |
| --- | --- |
| **Programas** | Consultar, buscar y filtrar programas por nivel; administrar nombre, código interno, duración y estado local de convocatoria. |
| **Aprendices** | Registrar y actualizar datos de ejemplo, asociar opcionalmente un programa y consultar su estado de seguimiento. |
| **Instructores** | Administrar perfiles y especialidades. Los perfiles de demostración se encuentran inactivos y no son instructores reales. |
| **Cursos** | Asociar cada curso a un programa y a un instructor activo; registrar descripción, horas y estado local. |
| **Matrículas** | Relacionar aprendices y cursos, registrar fecha y estado, y evitar duplicar la misma pareja aprendiz/curso. |
| **Calificaciones** | Registrar una nota de 0 a 5 y una observación; la equivalencia A/D se muestra como ayuda local y no reemplaza los criterios institucionales. |
| **Reglas y manuales** | Consultar resúmenes de orientación y leer o descargar en PDF los dos documentos del proyecto. |

En cada listado se puede buscar, aplicar los filtros disponibles, abrir el detalle, editar o eliminar. Las relaciones impiden eliminar algunos registros que todavía se usan en cursos, matrículas o calificaciones.

## Tecnologías y arquitectura

- **Frontend:** HTML, CSS y JavaScript nativo, compilados/servidos en desarrollo con Vite.
- **Backend:** API REST con Node.js y Express.
- **Almacenamiento activo:** `backend/data/message.json`. La API valida cada petición y escribe cambios de forma serializada en ese archivo.
- **Despliegue local:** Docker Compose inicia la API y un servidor Nginx para el sitio.
- **PostgreSQL:** existe una estructura opcional de migraciones e importación en `base_de_datos/`; no es el almacenamiento que usa la API activa.

Flujo habitual de una operación:

1. El usuario abre un módulo y completa un formulario en el navegador.
2. `frontend/app.js` envía una petición HTTP a la API configurada en `frontend/.env`.
3. `backend/src/server.js` valida la entrada con `backend/src/validation.js`.
4. `backend/src/json-store.js` comprueba relaciones y duplicados y guarda el cambio en `backend/data/message.json`.
5. La API responde con el registro actualizado y la interfaz vuelve a cargar los datos.

## Estructura del proyecto

```text
.
├── backend/
│   ├── data/message.json
│   ├── src/
│   │   ├── server.js
│   │   ├── validation.js
│   │   └── json-store.js
│   ├── test/
│   │   ├── validation.test.js
│   │   └── json-store.test.js
│   ├── Dockerfile
│   ├── package-lock.json
│   ├── package.json
│   └── .env.example
├── base_de_datos/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   └── 002_course_program.sql
│   ├── src/
│   │   ├── migrations.js
│   │   ├── migrate.js
│   │   └── import-legacy.js
│   ├── legacy/message.json
│   ├── docker-compose.yml
│   ├── package-lock.json
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── assets/logo-sena.png
│   │   └── manuales/
│   ├── app.js
│   ├── index.html
│   ├── styles.css
│   ├── config.js
│   ├── config.js.template
│   ├── nginx.conf
│   ├── Dockerfile
│   ├── package-lock.json
│   ├── package.json
│   └── .env.example
├── docker-compose.yml
├── package.json
├── .env.example
├── .gitignore
├── .dockerignore
├── documentacion.md
└── README.md
```

### Responsabilidad de los archivos

| Ruta | Para qué sirve |
| --- | --- |
| `frontend/index.html` | Estructura inicial, navegación, uso del logo y carga del CSS/JavaScript. |
| `frontend/app.js` | Módulos, rutas, listados, filtros, formularios, relaciones con la API y sección de manuales. |
| `frontend/styles.css` | Colores, componentes, formularios, tablas y diseño adaptable a pantallas pequeñas. |
| `frontend/config.js` | Resuelve la URL de API en desarrollo y permite usar la URL inyectada por Docker. |
| `frontend/config.js.template` | Plantilla que Nginx convierte en `config.js` durante el despliegue Docker usando `API_BASE_URL`. |
| `frontend/public/assets/logo-sena.png` | Imagen del logo usada en la cabecera, el pie de página y el favicon. |
| `frontend/public/manuales/*.md` | Texto de lectura en línea que acompaña los manuales del proyecto. |
| `frontend/public/manuales/*.pdf` | Archivos que se pueden abrir o descargar desde la sección de manuales. |
| `frontend/.env.example` | URL base de la API para Vite en desarrollo (`VITE_API_BASE_URL`). |
| `frontend/Dockerfile`, `frontend/nginx.conf` | Construcción del contenedor web y rutas de Nginx, incluida la navegación del cliente. |
| `backend/src/server.js` | Endpoints REST, CORS, estado `/health` y conexión del servidor. |
| `backend/src/validation.js` | Campos permitidos, tipos y validaciones de los datos recibidos. |
| `backend/src/json-store.js` | Lectura, escritura atómica, relaciones, unicidad y reglas para eliminar registros. |
| `backend/data/message.json` | Datos iniciales y almacenamiento persistente del backend activo. Los códigos `REF-*` y las cuentas `example.com` son referencias de demostración. |
| `backend/test/*.test.js` | Pruebas automatizadas de validación y almacenamiento. |
| `backend/.env.example` | Puerto, ruta del JSON y orígenes permitidos para CORS. |
| `backend/Dockerfile` | Imagen de producción de la API. |
| `base_de_datos/migrations/*.sql` | Esquema PostgreSQL opcional y cambios de esquema versionados. |
| `base_de_datos/src/migrations.js` | Aplicación ordenada de las migraciones PostgreSQL. |
| `base_de_datos/src/migrate.js` | Punto de entrada para aplicar migraciones a una base PostgreSQL. |
| `base_de_datos/src/import-legacy.js` | Importación de `base_de_datos/legacy/message.json` a PostgreSQL; no cambia el almacenamiento activo JSON. |
| `base_de_datos/.env.example`, `base_de_datos/docker-compose.yml` | Configuración opcional de conexión y servicio PostgreSQL. |
| `package.json` | Atajos para iniciar la API, el frontend y Docker Compose desde la raíz. |
| `docker-compose.yml` | Servicios web/API, puertos y montaje persistente del archivo JSON. |
| `.env.example` | Variables del despliegue Docker principal. |
| `.gitignore`, `.dockerignore` | Archivos excluidos del control de versiones y del contexto de construcción. |
| `documentacion.md` | Documentación adicional del proyecto. |

Los archivos `.env`, `node_modules/` y los artefactos generados no se deben compartir ni versionar. Los archivos `package-lock.json` fijan las versiones instaladas por npm.

## Requisitos

- **Desarrollo local:** Node.js 20 o posterior y npm.
- **Docker:** Docker Desktop o Docker Engine con el complemento Docker Compose.
- Un navegador actualizado.

## Inicio rápido con Docker

Desde la carpeta raíz del proyecto, en PowerShell:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Abre:

| Servicio | Dirección |
| --- | --- |
| Aplicación web | `http://localhost:8080` |
| API REST | `http://localhost:3001` |
| Estado de la API | `http://localhost:3001/health` |

El endpoint de estado responde `{"status":"ok"}` cuando la API puede leer los datos. Docker monta `backend/data/message.json` desde el host para conservar los cambios al reiniciar contenedores.

Para detener servicios sin borrar los registros:

```powershell
docker compose down
```

`docker compose down -v` no es necesario para este proyecto: los datos se guardan en un archivo del repositorio. Antes de probar cambios, crea una copia de `backend/data/message.json`.

## Ejecución local para desarrollo

### 1. Configura e inicia el backend

Abre una terminal en la raíz y ejecuta:

```powershell
Copy-Item backend\.env.example backend\.env
Set-Location backend
npm install
npm run dev
```

La API queda en `http://localhost:3001`. Comprueba `http://localhost:3001/health`. Para iniciar sin recarga automática, usa `npm start`.

### 2. Configura e inicia el frontend

Abre una segunda terminal en la raíz:

```powershell
Copy-Item frontend\.env.example frontend\.env
Set-Location frontend
npm install
npm run dev
```

Vite muestra la dirección del sitio; normalmente es `http://localhost:5173`. La plantilla `.env.example` apunta a `http://localhost:3001`. Si cambias la dirección de la API, actualiza `VITE_API_BASE_URL` en `frontend/.env` y reinicia Vite.

### Atajos desde la raíz

Después de instalar dependencias en `backend/` y `frontend/` y crear sus archivos `.env`:

```powershell
# Terminal 1
npm run api

# Terminal 2
npm run web
```

## Cómo funciona cada módulo

1. **Programas:** `codigo` identifica el registro dentro de este aplicativo; los prefijos `REF-` distinguen ejemplos. La duración y el nivel son de referencia, no confirman una convocatoria. Los programas añadidos como ejemplos empiezan con inscripciones cerradas.
2. **Aprendices:** el documento se captura como texto para conservar ceros iniciales. La asociación con un programa es opcional; el resto de datos obligatorios se valida en el navegador y en la API.
3. **Instructores:** los perfiles cuyo nombre inicia con “Perfil de ejemplo” son datos ficticios de muestra, están inactivos y no aparecen como opción para asignar cursos nuevos.
4. **Cursos:** requieren un programa existente y un instructor activo. El formulario solo ofrece instructores activos y la API aplica la misma regla al crear o cambiar la asignación.
5. **Matrículas:** se relacionan con aprendiz y curso. La API rechaza una matrícula duplicada para la misma pareja.
6. **Calificaciones:** la nota debe estar entre 0 y 5. La etiqueta de resultado mostrada por el aplicativo es una equivalencia de referencia; usa los criterios oficiales del resultado de aprendizaje.
7. **Reglas y manuales:** la página ofrece resúmenes, búsqueda, lectura en pantalla y enlaces directos para abrir o descargar los archivos PDF.

## API y reglas de datos

La API devuelve identificadores como texto. Las fechas se envían como `YYYY-MM-DD`.

| Recurso | Campos principales | Relaciones / controles |
| --- | --- | --- |
| `/programas` | `nombre`, `codigo`, `nivel`, `duracion`, `estado` | Código único; duración mayor que cero. `codigo` es interno a la aplicación. |
| `/aprendices` | `documento`, `nombres`, `apellidos`, `correo`, `telefono`, `fechaNacimiento`, `ciudad`, `programaId`, `estado` | Documento de 6–12 dígitos, celular de 10 dígitos, correo único; programa opcional. |
| `/instructores` | `documento`, `nombres`, `apellidos`, `correo`, `especialidad`, `estado` | Documento y correo únicos. |
| `/cursos` | `nombre`, `descripcion`, `horas`, `instructorId`, `programaId`, `estado` | Programa existente e instructor activo al crear o cambiar asignación; horas mayores que cero. |
| `/matriculas` | `aprendizId`, `cursoId`, `fechaMatricula`, `estado` | Aprendiz y curso deben existir; combinación única. |
| `/calificaciones` | `matriculaId`, `nota`, `observacion`, `fecha` | Matrícula existente; nota dentro del rango de 0 a 5. |

Para cada recurso, están disponibles estas operaciones:

| Método | Ruta | Acción |
| --- | --- | --- |
| `GET` | `/{recurso}` | Listar registros. |
| `POST` | `/{recurso}` | Crear un registro; responde `201`. |
| `GET` | `/{recurso}/:id` | Consultar un registro; responde `404` si no existe. |
| `PUT` | `/{recurso}/:id` | Reemplazar los campos enviados. |
| `PATCH` | `/{recurso}/:id` | Actualizar parcialmente. |
| `DELETE` | `/{recurso}/:id` | Eliminar; responde `204` si se completó. |

La API responde `400` ante datos inválidos, `404` ante registros inexistentes y `409` ante duplicados, relaciones inexistentes o eliminaciones que romperían relaciones. Los correos se guardan en minúsculas y las comparaciones de unicidad no distinguen mayúsculas/minúsculas.

Ejemplo de creación de un programa de referencia:

```http
POST /programas
Content-Type: application/json

{"nombre":"Técnico en Sistemas","codigo":"REF-TSI","nivel":"Técnico","duracion":15,"estado":false}
```

Para consultar los registros, abre el módulo correspondiente o solicita, por ejemplo, `GET http://localhost:3001/aprendices`. Los cambios se guardan en `backend/data/message.json`. Evita ejecutar varias instancias de la API que escriban simultáneamente en ese archivo.

## Manuales y recursos

En la sección **Reglas y Manuales** se pueden leer los textos de orientación y realizar estas acciones:

- **Descargar manual en PDF:** guarda una copia local en el dispositivo.
- **Abrir PDF:** usa el visor del navegador o el lector PDF instalado.
- **Leer aquí:** consulta la versión de lectura en pantalla.

Los archivos están en `frontend/public/manuales/`. Si reemplazas un PDF, conserva su ruta o actualiza los enlaces de `frontend/app.js` y `frontend/index.html`. El logo se encuentra en `frontend/public/assets/logo-sena.png`.

## Pruebas, compilación y solución de problemas

### Pruebas del backend y compilación del frontend

```powershell
Set-Location backend
npm test
Set-Location ..\frontend
npm run build
```

La compilación del frontend escribe sus artefactos en `frontend/dist/`.

### Problemas frecuentes

| Problema | Qué revisar |
| --- | --- |
| La página muestra “API sin conexión” | Confirma que el backend inició, abre `/health` y revisa `VITE_API_BASE_URL` o `API_BASE_URL`. |
| Error de CORS | Añade el origen del frontend a `CORS_ORIGINS` en `backend/.env` o en el `.env` de Docker y reinicia la API. |
| El puerto está ocupado | Cambia `PORT`/`BACKEND_PORT`, `API_PORT` o `FRONTEND_PORT` y alinea la URL de API del frontend. |
| No aparecen manuales o logo | Verifica que los archivos estén bajo `frontend/public/` y que la ruta del recurso coincida exactamente. |
| Los registros no persisten en Docker | Comprueba que `backend/data/message.json` exista y que el montaje del servicio backend siga activo. |
| No se puede borrar un registro | Consulta primero los cursos, matrículas o calificaciones relacionados; el backend protege las relaciones existentes. |
| `npm` no se reconoce | Instala Node.js 20 o posterior, abre una terminal nueva y vuelve a comprobar `node --version` y `npm --version`. |

## Base de datos PostgreSQL opcional

`base_de_datos/` contiene un prototipo PostgreSQL independiente. **No se conecta automáticamente con la API Express**, que sigue leyendo y escribiendo `backend/data/message.json`.

Para usar las herramientas opcionales:

1. Crea `base_de_datos/.env` a partir de `base_de_datos/.env.example`.
2. Desde `base_de_datos/`, puedes iniciar el PostgreSQL de desarrollo incluido:

   ```powershell
   Set-Location base_de_datos
   Copy-Item .env.example .env
   docker compose up -d database
   ```

   También puedes conectar una instancia PostgreSQL propia; en ese caso, ajusta `DATABASE_URL` en `base_de_datos/.env`.
3. Instala dependencias e inicia las migraciones desde `base_de_datos/`:

   ```powershell
   Set-Location base_de_datos
   Copy-Item .env.example .env
   npm install
   npm run migrate
   ```

4. Para importar los datos de ejemplo de esa carpeta a PostgreSQL, ejecuta `npm run import:legacy`. Para detener el contenedor opcional sin borrar su volumen, ejecuta `docker compose down` desde `base_de_datos/`.

La importación usa `base_de_datos/legacy/message.json`; no migra automáticamente los cambios recientes de `backend/data/message.json`. Haz una copia de seguridad y verifica los registros antes de usar este prototipo como sistema persistente.
