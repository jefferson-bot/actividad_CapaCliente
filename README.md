# Formación Huila

Sistema de gestión académica con una interfaz web y una API REST. La API lee y guarda todos los registros directamente en `message.json`, en las colecciones `programas`, `aprendices`, `instructores`, `cursos`, `matriculas` y `calificaciones`.

## Ejecutar con Docker

Requisitos: Docker con Docker Compose.

Desde la raíz del proyecto:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

- Sitio web: `http://localhost:8080`
- API: `http://localhost:3001`
- Estado de la API: `http://localhost:3001/health`

El archivo de datos de la raíz se monta en el contenedor. Los registros nuevos permanecen en `message.json` aunque se reinicien los servicios. No ejecutes varias instancias de la API escribiendo en el mismo archivo al mismo tiempo.

Para detener los servicios: `docker compose down`. Esto no elimina los registros.

## Levantar el servidor de pruebas y ejecutar el cliente

Requisitos: Node.js 20 o posterior y `npm`. Necesitarás **dos terminales** abiertas (una para el servidor y otra para el cliente).

### 1. Levantar el servidor de pruebas (Backend / API)

El servidor de pruebas expone la API REST y lee/guarda los datos en el archivo `message.json` de la raíz del proyecto.

1. Abre una terminal y entra a la carpeta `backend/`:

   ```powershell
   cd backend
   ```

2. Crea el archivo de variables de entorno a partir de la plantilla (en Linux/macOS usa `cp .env.example .env`):

   ```powershell
   Copy-Item .env.example .env
   ```

3. Instala las dependencias:

   ```powershell
   npm install
   ```

4. Inicia el servidor de pruebas en modo desarrollo (recarga automática ante cambios):

   ```powershell
   npm run dev
   ```

   > Si prefieres ejecutarlo sin recarga automática, usa `npm start`.

5. Verifica en el navegador o con `curl` que la API responde en `http://localhost:3001/health` (debe devolver `{"status":"ok"}`).

### 2. Ejecutar el cliente (Frontend web)

Con el servidor de pruebas en ejecución, abre una **segunda terminal** para iniciar la interfaz web:

1. Entra a la carpeta `frontend/`:

   ```powershell
   cd frontend
   ```

2. Crea el archivo de variables de entorno a partir de la plantilla (apunta por defecto a `http://localhost:3001`):

   ```powershell
   Copy-Item .env.example .env
   ```

3. Instala las dependencias:

   ```powershell
   npm install
   ```

4. Inicia el servidor de desarrollo del cliente:

   ```powershell
   npm run dev
   ```

5. Abre en tu navegador la URL que muestre Vite en la terminal, normalmente `http://localhost:5173`.

### Atajos desde la raíz del proyecto

Una vez configurados los archivos `.env` e instaladas las dependencias en `backend/` y `frontend/`, puedes iniciar cada servicio directamente desde la raíz del proyecto en terminales separadas:

```powershell
# Terminal 1: levantar servidor de pruebas
npm run api
```

```powershell
# Terminal 2: ejecutar cliente web
npm run web
```

## API REST

La interfaz web consulta estos endpoints para mostrar, crear, editar y eliminar registros:

| Recurso | Campos principales | Relaciones |
| --- | --- | --- |
| `/programas` | `nombre`, `codigo`, `nivel`, `duracion`, `estado` | `codigo` único |
| `/aprendices` | `documento`, `nombres`, `apellidos`, `correo`, `telefono`, `fechaNacimiento`, `ciudad`, `estado` | `programaId` opcional |
| `/instructores` | `documento`, `nombres`, `apellidos`, `correo`, `especialidad`, `estado` | Pueden dictar varios cursos |
| `/cursos` | `nombre`, `descripcion`, `horas`, `estado` | `instructorId` y `programaId` |
| `/matriculas` | `fechaMatricula`, `estado` | `aprendizId` y `cursoId`; combinación única |
| `/calificaciones` | `nota`, `observacion`, `fecha` | `matriculaId`; nota entre 0 y 5 |

Para cada recurso `{recurso}` están disponibles:

| Método | Ruta | Resultado |
| --- | --- | --- |
| `GET` | `/{recurso}` | Lista todos los registros |
| `POST` | `/{recurso}` | Crea y devuelve el registro (`201`) |
| `GET` | `/{recurso}/:id` | Consulta un registro (`200`, o `404`) |
| `PUT` | `/{recurso}/:id` | Actualiza el registro |
| `PATCH` | `/{recurso}/:id` | Actualiza parcialmente |
| `DELETE` | `/{recurso}/:id` | Elimina (`204`) |

La API devuelve los identificadores como texto; los identificadores numéricos de los registros existentes se conservan en el archivo. Las fechas usan `YYYY-MM-DD`. Datos inválidos responden `400`; duplicados, relaciones inexistentes o eliminaciones que dejarían relaciones rotas responden `409`.

Ejemplo para crear un programa:

```http
POST /programas
Content-Type: application/json

{"nombre":"Análisis de datos","codigo":"AD","nivel":"Tecnólogo","duracion":18,"estado":true}
```

## Consultar registros

En el sitio, usa los módulos de la barra de navegación para abrir los listados. Cada módulo permite buscar y filtrar; desde un registro se puede abrir el detalle, editarlo o eliminarlo. La página de inicio muestra los recuentos y accesos a todos los módulos.

También puedes consultar los registros directamente con `GET`, por ejemplo `http://localhost:3001/aprendices`. El archivo `message.json` contiene los datos en formato JSON y se actualiza al crear, editar o eliminar registros desde la API o el sitio.

## Pruebas y compilación

```powershell
Set-Location backend
npm test
Set-Location ..\frontend
npm run build
```
