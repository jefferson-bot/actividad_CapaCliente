# Documentación del Proyecto — Formación Huila

## 1. Visión general del proyecto

**Formación Huila** es una aplicación web de gestión académica diseñada para administrar la información de una institución o centro de formación. Desde una interfaz visual en el navegador, permite consultar, crear, editar, filtrar y eliminar registros organizados en seis módulos principales conectados entre sí:

1. **Programas**: carreras o programas de formación (por ejemplo, *Análisis y Desarrollo de Software*), con código único, nivel, duración en meses y estado de inscripciones.
2. **Aprendices**: estudiantes registrados con sus datos personales, documento, correo, ciudad, estado y programa al que pertenecen.
3. **Instructores**: docentes con sus datos de contacto, especialidad y estado activo/inactivo.
4. **Cursos**: asignaturas o módulos formativos asociados a un instructor y a un programa, con su carga horaria y estado.
5. **Matrículas**: inscripciones de un aprendiz en un curso específico, con fecha y estado (evitando matrículas duplicadas en el mismo curso).
6. **Calificaciones**: notas (en escala de 0 a 5), observaciones y fecha asociadas a una matrícula.

### ¿Cómo funciona el sistema en conjunto?

El proyecto sigue una arquitectura separada en dos partes principales que se comunican entre sí:

- **Cliente web (`frontend/`)**: es la parte visual que ve y usa el usuario en su navegador (menús, tablas, formularios, búsquedas y mensajes de confirmación). En desarrollo técnico se suele llamar *frontend* (capa visible).
- **Servidor de datos (`backend/`)**: es el programa que recibe las solicitudes del cliente web, valida que los datos sean correctos y los guarda de forma permanente. En desarrollo se conoce como *backend* (capa interna o servidor). Ambos se comunican mediante una **API REST** (un conjunto de direcciones web estandarizadas que permiten pedir, enviar, modificar o borrar información usando reglas claras).

Actualmente, toda la información se almacena en un único archivo de texto estructurado llamado **JSON** (*JavaScript Object Notation*, un formato ligero y legible tanto para personas como para programas): `backend/data/message.json`.

Además, el proyecto incluye una carpeta adicional llamada **`base_de_datos/`**, preparada con tablas y scripts para usar **PostgreSQL** (un sistema profesional de base de datos relacional), aunque **la versión actual de la aplicación no está conectada a PostgreSQL** y trabaja directamente con el archivo JSON mencionado.

Finalmente, el proyecto cuenta con configuración para **Docker** (una herramienta que empaqueta la aplicación y sus requisitos dentro de "contenedores" aislados para que funcione igual en cualquier computador sin instalar manualmente cada componente).

---

## 2. Estructura general de carpetas

A continuación se muestra el árbol completo del proyecto desde la carpeta raíz (`servidor/`), omitiendo carpetas de dependencias instaladas (`node_modules/`) y el historial interno de control de versiones (`.git/`):

```text
servidor/
├── .dockerignore
├── .env
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
├── README.md
├── backend/
│   ├── .env
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   ├── data/
│   │   └── message.json
│   ├── src/
│   │   ├── json-store.js
│   │   ├── server.js
│   │   └── validation.js
│   └── test/
│       ├── json-store.test.js
│       └── validation.test.js
├── frontend/
│   ├── .env
│   ├── .env.example
│   ├── Dockerfile
│   ├── app.js
│   ├── config.js
│   ├── config.js.template
│   ├── index.html
│   ├── nginx.conf
│   ├── package.json
│   ├── package-lock.json
│   └── styles.css
└── base_de_datos/
    ├── .env
    ├── .env.example
    ├── docker-compose.yml
    ├── package.json
    ├── package-lock.json
    ├── legacy/
    │   └── message.json
    ├── migrations/
    │   ├── 001_initial_schema.sql
    │   └── 002_course_program.sql
    └── src/
        ├── import-legacy.js
        ├── migrate.js
        └── migrations.js
```

> **Nota sobre carpetas generadas o instaladas (omitidas en el detalle):**
> - **`.git/`**: carpeta oculta administrada automáticamente por Git (el sistema de control de versiones que guarda el historial de cambios del código).
> - **`node_modules/`** (presente dentro de `backend/`, `frontend/` y `base_de_datos/`): carpetas generadas automáticamente al ejecutar `npm install`; contienen las librerías externas descargadas que necesitan los programas para funcionar y no se editan manualmente.

---

## 3. Carpeta raíz (`servidor/`)

La carpeta raíz reúne los archivos generales de documentación, configuración global y arranque conjunto del proyecto.

| Archivo | Rol principal |
| --- | --- |
| `README.md` | Guía práctica de instalación, ejecución y uso de la API. |
| `package.json` | Atajos de comandos para ejecutar el sistema sin Docker. |
| `docker-compose.yml` | Orquestador para levantar servidor y cliente juntos con Docker. |
| `.env` | Variables de entorno activas en el equipo local para Docker Compose. |
| `.env.example` | Plantilla de referencia de las variables de entorno para Docker Compose. |
| `.gitignore` | Lista de archivos que no deben subirse al repositorio de código. |
| `.dockerignore` | Lista de archivos que Docker debe omitir al construir imágenes. |

### Descripción de cada archivo en la raíz

- **`README.md`**: manual técnico y de arranque rápido escrito en Markdown. Explica cómo levantar el proyecto tanto con Docker como de forma manual (servidor de pruebas y cliente web por separado), qué rutas ofrece la API REST, cómo consultar registros y cómo correr las pruebas.
- **`package.json`**: archivo de configuración de **Node.js** / **npm** (el entorno que ejecuta código JavaScript fuera del navegador y su gestor de comandos). No instala librerías propias, pero define cuatro atajos útiles:
  - `npm run api`: inicia el servidor de pruebas (`backend/`).
  - `npm run web`: inicia el cliente web (`frontend/`).
  - `npm run stack:up`: construye e inicia todo el sistema con Docker.
  - `npm run stack:down`: detiene los contenedores de Docker.
- **`docker-compose.yml`**: archivo de instrucciones para **Docker Compose** (herramienta que coordina varios contenedores a la vez). Define dos servicios:
  - `backend`: construye el servidor usando `backend/Dockerfile`, lo expone en el puerto configurado (`3001` por defecto) y conecta el archivo `backend/data/message.json` dentro del contenedor para que los cambios no se pierdan al apagarlo.
  - `frontend`: construye el sitio web usando `frontend/Dockerfile`, lo expone en el puerto `8080` y espera a que `backend` esté listo.
- **`.env` y `.env.example`**: archivos de **variables de entorno** (ajustes externos como puertos o direcciones web, que permiten cambiar la configuración sin modificar el código fuente).
  - `.env.example` es la plantilla pública que se comparte en el proyecto con los valores estándar (`BACKEND_PORT=3001`, `API_PORT=3001`, `FRONTEND_PORT=8080`, `API_BASE_URL=http://localhost:3001` y `CORS_ORIGINS` con los orígenes permitidos).
  - `.env` es la copia local activa que lee Docker Compose al arrancar.
- **`.gitignore`**: indica a Git qué archivos o carpetas locales debe ignorar para no subirlos a la nube (como `node_modules/`, compilaciones en `frontend/dist/`, archivos privados `.env`, registros `.log` y `base_de_datos/data/`).
- **`.dockerignore`**: indica a Docker qué carpetas omitir al empaquetar la aplicación (`.git`, `.env`, `node_modules`, `frontend/dist` y `base_de_datos`), haciendo que los contenedores sean más livianos y seguros.

---

## 4. Módulo del servidor (`backend/`)

Esta carpeta contiene toda la lógica de la API REST: recibe peticiones desde la interfaz web (o herramientas externas), valida los datos, cuida que no haya registros duplicados ni relaciones rotas y guarda los cambios en `message.json`.

### Archivos de configuración y empaquetado en `backend/`

- **`package.json`**: define el nombre del módulo (`@formacion/backend`), indica que usa módulos modernos de JavaScript (`"type": "module"`), declara sus dos librerías esenciales:
  - `express`: marco de trabajo muy popular para crear servidores web y APIs en Node.js.
  - `dotenv`: librería que lee las variables guardadas en el archivo `.env`.
  También define los comandos del servidor:
  - `npm start`: inicia el servidor en modo normal.
  - `npm run dev`: inicia el servidor con reinicio automático cada vez que cambia un archivo (ideal para desarrollo y pruebas).
  - `npm test`: ejecuta las pruebas automatizadas del backend.
- **`package-lock.json`**: archivo generado automáticamente por `npm` (*lockfile*) que registra las versiones exactas de las librerías instaladas en `backend/node_modules/` para garantizar que todos los equipos instalen exactamente lo mismo.
- **`.env.example` y `.env`**: configuración local del servidor cuando se ejecuta sin Docker. Define:
  - `PORT=3001`: puerto de red donde escucha la API.
  - `MESSAGE_FILE=data/message.json`: ruta al archivo donde se guardan los datos.
  - `CORS_ORIGINS`: lista de direcciones web autorizadas a consultar esta API (una medida de seguridad de los navegadores llamada **CORS**, *Cross-Origin Resource Sharing*, que impide que sitios desconocidos lean datos sin permiso).
- **`Dockerfile`**: receta paso a paso para empaquetar el servidor en Docker usando una imagen ligera de Node.js 22 (`node:22-alpine`), instalar únicamente las dependencias necesarias para producción, copiar el código fuente y `backend/data/message.json`, y arrancarlo con `npm start`.

### Carpeta `backend/data/`

- **`message.json`**: archivo central de datos en formato JSON. Contiene seis listas (`programas`, `aprendices`, `instructores`, `cursos`, `matriculas` y `calificaciones`) con registros iniciales de ejemplo. Cada vez que un usuario crea, edita o elimina información desde el sitio web o la API, este archivo se actualiza en disco.

### Carpeta `backend/src/` (código fuente del servidor)

- **`server.js`**: punto de entrada principal del servidor Express. Sus responsabilidades son:
  - Cargar las variables de `backend/.env` y abrir `JsonStore` apuntando a `backend/data/message.json`.
  - Configurar los permisos CORS y la lectura de cuerpos en formato JSON (límite de `100kb`).
  - Exponer la ruta de verificación `/health` (devuelve `{"status": "ok"}` si el archivo de datos está disponible, útil para comprobar si el servidor está funcionando).
  - Generar automáticamente las rutas CRUD (Crear, Leer, Actualizar y Eliminar) para los seis recursos (`GET`, `POST`, `GET /:id`, `PUT /:id`, `PATCH /:id` y `DELETE /:id`).
  - Formatear los identificadores (`id` y campos terminados en `Id`) como texto y devolver códigos HTTP claros (`201` al crear, `204` al eliminar, `400` si hay datos inválidos, `404` si no existe, `409` si hay conflictos y `500` ante fallos internos).
- **`json-store.js`**: motor de lectura, escritura e integridad sobre `message.json`. Se encarga de:
  - Verificar al arranque que `message.json` tenga la estructura esperada con las seis colecciones.
  - Asignar identificadores numéricos consecutivos al crear nuevos registros.
  - Garantizar **campos únicos** (por ejemplo, que no se repitan códigos de programa ni documentos o correos de aprendices e instructores, ni se matricule dos veces al mismo aprendiz en el mismo curso).
  - Validar **integridad referencial** (que un curso apunte a un instructor y programa existentes, una matrícula a un aprendiz y curso existentes, etc.).
  - Aplicar **reglas al eliminar**: impide borrar registros que estén en uso (como un instructor con cursos o un aprendiz con matrículas), y en el caso de eliminar un programa que tenía aprendices asociados, deja el campo `programaId` de esos aprendices vacío (`null`) en lugar de romper el registro.
  - Guardar los cambios mediante escritura atómica (escribe primero en un archivo temporal `.tmp` y luego reemplaza `message.json`) usando una cola secuencial para evitar que dos escrituras simultáneas dañen el archivo.
- **`validation.js`**: diccionario de reglas de cada módulo y función `validate()`. Comprueba antes de guardar que:
  - Estén presentes todos los campos obligatorios.
  - No lleguen campos desconocidos o no permitidos.
  - Los valores cumplan su tipo: números positivos (`duracion`, `horas`), notas entre `0` y `5` (`nota`), booleanos (`true`/`false`), correos electrónicos con formato válido, fechas exactas en formato `YYYY-MM-DD` (verificando incluso fechas de calendario válidas como años bisiestos) y textos limpios sin espacios sobrantes.

### Carpeta `backend/test/` (pruebas automatizadas)

Contiene pruebas unitarias ejecutadas con el motor nativo de pruebas de Node.js (`node --test`) para comprobar que la lógica interna no falle tras realizar cambios:

- **`json-store.test.js`**: crea archivos temporales de prueba para verificar que los registros creados persisten al reiniciar el almacén, que se rechazan códigos duplicados o relaciones inexistentes y que al eliminar un programa se limpia correctamente el vínculo opcional en los aprendices.
- **`validation.test.js`**: verifica que `validate()` normalice correctamente los datos válidos, rechace campos vacíos o no permitidos, valide fechas imposibles o correos inválidos y controle los rangos de calificaciones y campos obligatorios en cursos y matrículas.

---

## 5. Módulo del cliente web (`frontend/`)

Esta carpeta contiene la interfaz gráfica que se abre en el navegador. Está construida con estándares web directos (HTML, CSS y JavaScript modular), sin frameworks pesados, lo que la hace rápida y fácil de mantener.

### Archivos de configuración y despliegue en `frontend/`

- **`package.json`**: configura el módulo `@formacion/frontend` e incluye únicamente **Vite** (`vite`) como herramienta de desarrollo (`npm run dev`, que levanta el servidor local en el puerto `5173` con recarga rápida) y de empaquetado (`npm run build`).
- **`package-lock.json`**: *lockfile* generado automáticamente por `npm` con las versiones exactas de Vite y sus submódulos instalados en `frontend/node_modules/`.
- **`.env.example` y `.env`**: definen la variable `VITE_API_BASE_URL=http://localhost:3001`, que indica al cliente web en ejecución local hacia qué dirección debe enviar sus peticiones de datos.
- **`Dockerfile`**: receta para el entorno Docker usando **Nginx** (`nginx:1.27-alpine`, un servidor web muy ligero y rápido para servir archivos estáticos). Copia `index.html`, `app.js`, `styles.css`, `nginx.conf` y `config.js.template`.
- **`nginx.conf`**: archivo de configuración de Nginx. Escucha en el puerto `80` y redirige cualquier ruta interna (como `/programas` o `/aprendices/nuevo`) hacia `index.html`, permitiendo que la navegación de la aplicación funcione sin errores 404 al recargar la página.
- **`config.js.template`**: plantilla usada automáticamente por Nginx al iniciar el contenedor Docker para generar `config.js` reemplazando `${API_BASE_URL}` con el valor definido en el `.env` de la raíz.

### Código fuente del cliente web en `frontend/`

- **`index.html`**: estructura base de la página web (al ser una *SPA*, *Single Page Application* o aplicación de una sola página, todo ocurre sobre este mismo archivo HTML sin recargar el navegador). Incluye la barra de navegación superior con los seis módulos, el indicador visual de estado de conexión con la API (`Verificando API` / `API conectada` / `API sin conexión`), el contenedor principal `#app` y la zona `#toast` para notificaciones emergentes.
- **`config.js`**: archivo pequeño que determina la URL base de la API siguiendo este orden de prioridad: primero la variable `VITE_API_BASE_URL` (cuando se ejecuta con Vite), luego `window.FORMACION_API_BASE_URL` y, por defecto, `http://localhost:3001`.
- **`app.js`**: corazón de la interfaz web. Se encarga de:
  - Definir la configuración de los seis módulos (campos, tipos de entrada, etiquetas, columnas de tabla y relaciones entre entidades).
  - Gestionar las rutas del navegador (`/`, `/{modulo}`, `/{modulo}/nuevo`, `/{modulo}/{id}`, `/{modulo}/{id}/editar`) sin recargar la página.
  - Renderizar la pantalla de inicio con contadores y accesos rápidos, las tablas con buscador en tiempo real y filtros combinables (por nivel, programa, curso o estado), los formularios dinámicos de creación/edición y las vistas de detalle.
  - Enviar peticiones `GET`, `POST`, `PUT` y `DELETE` a la API y mostrar alertas de éxito o error mediante mensajes emergentes (*toasts*).
- **`styles.css`**: hoja de estilos visuales del sitio. Define la paleta de colores, tipografías (`Bricolage Grotesque` y `Figtree`), diseño adaptable a pantallas de escritorio, tablet y móvil (*responsive*), estilos de tarjetas, tablas, formularios, etiquetas de estado y soporte para preferencia de movimiento reducido (`prefers-reduced-motion`).

---

## 6. Módulo de base de datos relacional (`base_de_datos/`)

Esta carpeta contiene una implementación independiente pensada para trabajar con **PostgreSQL** (un motor de base de datos profesional en servidor), junto con scripts para crear sus tablas e importar datos desde JSON.

> **Importante sobre su uso actual:** Ningún archivo de `backend/`, `frontend/` ni del `docker-compose.yml` de la raíz utiliza actualmente esta carpeta. La aplicación en funcionamiento opera únicamente con `backend/data/message.json`. No se puede determinar con certeza desde el código si `base_de_datos/` se conserva para una futura migración a PostgreSQL o si quedó de una etapa anterior del proyecto.

### Archivos de configuración en `base_de_datos/`

- **`package.json`**: declara el módulo `@formacion/database`, sus librerías (`pg` para conectarse a PostgreSQL y `dotenv` para leer `.env`) y dos scripts:
  - `npm run migrate`: crea las tablas en PostgreSQL.
  - `npm run import:legacy`: crea las tablas si no existen e importa datos desde un archivo JSON.
- **`package-lock.json`**: *lockfile* generado automáticamente por `npm` con las versiones exactas instaladas en `base_de_datos/node_modules/`.
- **`.env.example` y `.env`**: variables de conexión a PostgreSQL (`POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT`, `DATABASE_URL`) y `LEGACY_JSON=legacy/message.json`.
- **`docker-compose.yml`**: levanta **únicamente** un contenedor de PostgreSQL 16 (`postgres:16-alpine`) en el puerto `5432`, con un volumen persistente llamado `formacion_data` y una comprobación periódica de salud (`pg_isready`).

### Subcarpetas de `base_de_datos/`

- **`migrations/`** (esquema de tablas mediante **migraciones**, es decir, archivos SQL numerados que construyen o actualizan la base de datos paso a paso):
  - **`001_initial_schema.sql`**: crea las seis tablas principales (`programas`, `instructores`, `aprendices`, `cursos`, `matriculas`, `calificaciones`), sus claves primarias, restricciones de unicidad, validaciones numéricas (como `duracion > 0` y `nota` entre `0` y `5`), relaciones entre tablas (*llaves foráneas*) e índices para acelerar búsquedas.
  - **`002_course_program.sql`**: añade la columna `programaId` a la tabla `cursos` con su relación hacia `programas` y su índice correspondiente.
- **`src/`** (programas en Node.js para ejecutar las tareas sobre PostgreSQL):
  - **`migrations.js`**: función reutilizable `migrate(client)` que crea una tabla de control (`schema_migrations`), lee en orden los archivos `.sql` de `migrations/` y aplica únicamente los que no hayan sido ejecutados todavía.
  - **`migrate.js`**: script ejecutable que se conecta a PostgreSQL usando `DATABASE_URL` y llama a `migrate()`.
  - **`import-legacy.js`**: script que ejecuta las migraciones y luego lee el archivo JSON indicado en `LEGACY_JSON` (por defecto `legacy/message.json`), normaliza los identificadores y estados, e inserta o actualiza los registros en PostgreSQL dentro de una transacción segura.
- **`legacy/`**:
  - **`message.json`**: copia antigua de datos en formato JSON (incluye un registro de prueba adicional respecto al archivo actual en `backend/data/message.json`). Sirve únicamente como archivo de entrada por defecto si se ejecuta `import-legacy.js`.

---

## 7. Cuadros comparativos de archivos similares

En un proyecto dividido en módulos independientes existen varios archivos con nombres iguales o parecidos. Los siguientes cuadros aclaran en qué se diferencian y para qué sirve cada uno.

### 7.1 Archivos de variables de entorno (`.env` vs `.env.example`)

En todos los casos, **`.env.example`** es la plantilla pública de referencia (se guarda en el repositorio) y **`.env`** es la copia activa en tu equipo (excluida de Git y Docker para no mezclar configuraciones locales ni credenciales).

| Ubicación | Quién lo lee | Qué configura exactamente | Cuándo se usa |
| --- | --- | --- | --- |
| `.env` y `.env.example` (raíz) | `docker-compose.yml` (raíz) | Puertos de Docker (`BACKEND_PORT`, `API_PORT`, `FRONTEND_PORT`), `API_BASE_URL` y `CORS_ORIGINS`. | Al levantar todo con `docker compose up --build`. |
| `backend/.env` y `backend/.env.example` | `dotenv` en `backend/src/server.js` | Puerto del servidor (`PORT=3001`), ruta al JSON (`MESSAGE_FILE=data/message.json`) y `CORS_ORIGINS`. | Al correr la API sin Docker (`npm run dev` o `npm run api`). |
| `frontend/.env` y `frontend/.env.example` | Vite (servidor de desarrollo) | `VITE_API_BASE_URL=http://localhost:3001`. | Al correr el cliente sin Docker (`npm run dev` o `npm run web`). |
| `base_de_datos/.env` y `base_de_datos/.env.example` | `base_de_datos/docker-compose.yml` y scripts de `base_de_datos/src/` | Credenciales de PostgreSQL (`POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT`, `DATABASE_URL`) y `LEGACY_JSON`. | Solo si decides levantar PostgreSQL y correr migraciones. |

### 7.2 Archivos de gestión de Node.js (`package.json` vs `package-lock.json`)

| Archivo | Qué define | Qué contiene en este proyecto |
| --- | --- | --- |
| `package.json` (raíz) | Atajos globales del proyecto. | Sin dependencias. Solo scripts (`api`, `web`, `stack:up`, `stack:down`). |
| `backend/package.json` | Dependencias y scripts de la API. | `express` y `dotenv`. Scripts: `start`, `dev`, `test`. |
| `frontend/package.json` | Herramienta de desarrollo del cliente. | `vite` (solo desarrollo/compilación). Scripts: `dev`, `build`. |
| `base_de_datos/package.json` | Dependencias para PostgreSQL. | `pg` y `dotenv`. Scripts: `migrate`, `import:legacy`. |
| `package-lock.json` (en `backend/`, `frontend/`, `base_de_datos/`) | Registro exacto de versiones instaladas. | Generado automáticamente por `npm`; asegura instalaciones idénticas en cualquier equipo. |

### 7.3 Archivos de Docker (`docker-compose.yml` vs `Dockerfile` vs plantillas)

| Archivo | Qué es | Función dentro del sistema |
| --- | --- | --- |
| `docker-compose.yml` (raíz) | Orquestador principal. | Levanta juntos `backend` (`3001`) y `frontend` (`8080`), pasa variables del `.env` y monta `backend/data/message.json`. |
| `base_de_datos/docker-compose.yml` | Orquestador aislado de PostgreSQL. | Levanta solo PostgreSQL 16 (`5432`) con volumen `formacion_data`. La app actual no lo usa. |
| `backend/Dockerfile` | Receta de imagen del servidor. | Basada en `node:22-alpine`. Instala dependencias de producción y ejecuta `npm start`. |
| `frontend/Dockerfile` | Receta de imagen del cliente web. | Basada en `nginx:1.27-alpine`. Copia HTML/JS/CSS, `nginx.conf` y `config.js.template`. |
| `.dockerignore` | Filtro de empaquetado. | Evita copiar `.git`, `.env`, `node_modules`, `frontend/dist` y `base_de_datos` al construir las imágenes. |

### 7.4 Archivos de configuración del cliente web (`config.js` vs `config.js.template` vs `nginx.conf`)

| Archivo | Quién lo usa | Para qué sirve |
| --- | --- | --- |
| `frontend/config.js` | Vite (modo local sin Docker). | Lee `import.meta.env.VITE_API_BASE_URL` desde `frontend/.env` o usa `http://localhost:3001` por defecto. |
| `frontend/config.js.template` | Contenedor Docker (`nginx`). | Al arrancar el contenedor, Nginx reemplaza `${API_BASE_URL}` y sobrescribe `/usr/share/nginx/html/config.js` con el valor real del `.env` de la raíz. |
| `frontend/nginx.conf` | Servidor web Nginx en Docker. | Sirve la web en el puerto `80` y redirige rutas internas (como `/aprendices` o `/cursos/1`) a `index.html` para que la SPA no devuelva error 404. |

### 7.5 Archivos de datos JSON (`message.json`)

| Archivo | Estado | Función |
| --- | --- | --- |
| `backend/data/message.json` | **Activo** | Almacenamiento real que lee y actualiza la API en tiempo real. |
| `base_de_datos/legacy/message.json` | **Histórico / Respaldo antiguo** | Solo se usa como entrada por defecto si ejecutas `npm run import:legacy` dentro de `base_de_datos/` para migrar datos a PostgreSQL. |

### 7.6 Código y pruebas del servidor (`backend/`)

| Archivo | Capa | Función |
| --- | --- | --- |
| `backend/src/server.js` | Red / Rutas HTTP | Escucha en el puerto `3001`, gestiona CORS, expone `/health` y las rutas CRUD (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`). |
| `backend/src/validation.js` | Reglas de formato | Valida tipos, campos obligatorios, correos, fechas `YYYY-MM-DD`, rangos de notas (`0–5`) y rechaza campos desconocidos (`400`). |
| `backend/src/json-store.js` | Persistencia e integridad | Lee/escribe `message.json` de forma segura (mediante archivo temporal `.tmp`), valida unicidad y relaciones entre módulos (`409`). |
| `backend/test/validation.test.js` | Pruebas unitarias | Comprueba todas las reglas de `validation.js`. |
| `backend/test/json-store.test.js` | Pruebas unitarias | Comprueba guardado, recarga, duplicados y borrado en `json-store.js` usando carpetas temporales. |

---

## 8. Cómo funciona Docker paso a paso

Docker evita instalar Node.js o Nginx manualmente en cada equipo porque empaqueta cada servicio en su propio **contenedor** (un entorno aislado con todo lo necesario para ejecutarse).

Cuando ejecutas `docker compose up --build` en la raíz:

1. **Lectura de variables**: Docker Compose lee el archivo `.env` de la raíz (`BACKEND_PORT=3001`, `API_PORT=3001`, `FRONTEND_PORT=8080`, `API_BASE_URL=http://localhost:3001`, `CORS_ORIGINS=...`).
2. **Construcción e inicio del contenedor `backend`**:
   - Usa `backend/Dockerfile` con una imagen ligera de Node.js 22 (`node:22-alpine`).
   - Instala únicamente las dependencias de producción (`express` y `dotenv` mediante `npm install --omit=dev`).
   - Copia `backend/src/` y `backend/data/message.json` dentro de `/app`.
   - **Persistencia mediante volumen:** en `docker-compose.yml`, la línea `./backend/data/message.json:/app/data/message.json` enlaza el archivo real de tu disco con el archivo dentro del contenedor. Así, aunque reinicies o destruyas el contenedor, los registros creados o editados se conservan.
   - Publica el puerto `3001` del contenedor en el puerto `3001` de tu equipo y arranca `npm start`.
3. **Construcción e inicio del contenedor `frontend`**:
   - Usa `frontend/Dockerfile` con Nginx (`nginx:1.27-alpine`).
   - Copia `index.html`, `app.js`, `styles.css`, `nginx.conf` y `config.js.template`.
   - **Inyección automática de la URL de la API:** al arrancar el contenedor, Nginx procesa `config.js.template`, reemplaza `${API_BASE_URL}` por `http://localhost:3001` y genera `/usr/share/nginx/html/config.js`. Esto permite cambiar la dirección de la API desde `.env` sin editar el código ni reconstruir la imagen.
   - Publica el puerto `80` interno de Nginx en el puerto `8080` de tu equipo.

---

## 9. Cómo se conectan el cliente web y la API

Un punto importante de esta arquitectura es que **el servidor web del frontend (Vite o Nginx) solo entrega los archivos al navegador**; quien realmente consulta y envía datos a la API es **tu navegador ejecutando `app.js`**.

```text
  [ Tu Navegador ]
     │
     ├── 1. Pide la página web ──────────►  http://localhost:5173 (Vite sin Docker)
     │      (index.html, app.js, config.js) ó http://localhost:8080 (Nginx con Docker)
     │
     └── 2. app.js lee API_BASE de config.js ("http://localhost:3001")
            y envía peticiones REST (fetch) directamente a la API:
                                         │
                                         ▼
                               http://localhost:3001 (Backend Express)
                                         │
                                         ├── Verifica permiso CORS (Origin :5173 o :8080)
                                         ├── Valida campos (backend/src/validation.js)
                                         └── Lee/escribe JSON (backend/src/json-store.js → backend/data/message.json)
```

### Ciclo completo de una operación (ejemplo: crear un aprendiz)

1. **Carga de la interfaz**: al entrar a `http://localhost:5173` (o `:8080`), el navegador descarga `index.html`, `styles.css`, `app.js` y `config.js`.
2. **Lectura de la dirección de la API**: `app.js` importa `API_BASE` desde `config.js` (`http://localhost:3001`).
3. **Validación de seguridad CORS**: como la web corre en el puerto `5173` (u `8080`) y la API en el `3001`, el navegador los considera orígenes distintos. Antes de enviar cambios (`POST`, `PUT`, `DELETE`), hace una consulta previa (`OPTIONS`) para confirmar si tiene permiso. En `backend/src/server.js`, el servidor revisa `CORS_ORIGINS` y responde autorizando el acceso.
4. **Petición HTTP REST**: `app.js` ejecuta `fetch('http://localhost:3001/aprendices', { method: 'POST', ... })` enviando los datos en formato JSON.
5. **Validación y almacenamiento en el servidor**:
   - Si falta un campo obligatorio o el formato es incorrecto → `validation.js` devuelve **HTTP `400`** con el detalle del error.
   - Si el documento/correo ya existe o el `programaId` relacionado no existe → `json-store.js` devuelve **HTTP `409`**.
   - Si todo es válido → `json-store.js` asigna un nuevo `id`, actualiza `backend/data/message.json` y responde **HTTP `201`** con el registro guardado.
6. **Actualización visual**: `app.js` recibe la respuesta JSON, muestra el aviso de éxito (*"Registro creado correctamente"*) y redirige a la vista de detalle del nuevo registro sin recargar el navegador.

### Resumen de endpoints expuestos por la API

Para cada uno de los seis recursos (`programas`, `aprendices`, `instructores`, `cursos`, `matriculas`, `calificaciones`), la API expone:

- `GET /health`: verifica que la API y `backend/data/message.json` estén disponibles (`{"status": "ok"}`).
- `GET /{recurso}`: lista todos los registros.
- `GET /{recurso}/:id`: consulta un registro por su identificador (`200` o `404`).
- `POST /{recurso}`: crea un nuevo registro (`201`).
- `PUT /{recurso}/:id` / `PATCH /{recurso}/:id`: actualiza total o parcialmente un registro (`200`).
- `DELETE /{recurso}/:id`: elimina un registro si no tiene relaciones bloqueantes (`204` o `409`).
