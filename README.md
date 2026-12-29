# Soccer League Front Manager

**Languages / Idiomas:** [English](#english) | [Español](#español)

---

## English

### Description

Frontend application for managing the catalogs and operational information of a soccer league. It provides authenticated access to country, state, municipality, member, team, field, category, position and tournament management screens.

The backend API is consumed from `http://localhost:8080/` by default. This URL can be changed in `src/app/environments/environment.ts`.

### Features

#### Authentication and navigation

- User login.
- Protected application routes through `authGuard`.
- JWT storage in `sessionStorage`.
- Automatic `Authorization: Bearer <token>` headers through the HTTP interceptor.
- Automatic logout and redirection to login for `401` and `403` responses.
- Central navigation menu for the available management modules.

#### Available catalogs

- Countries.
- States.
- Municipalities.
- Member types.
- Members.
- Categories.
- Positions.
- Teams.
- Fields.
- Tournaments.

#### Tournament management

- Tournament listing with `Tournament Name`, `Start Date`, `End Date`, `Match Days` and `Category League`.
- Conversion of stored match-day codes to abbreviations, for example `67` is displayed as `Sat-Sun`.
- Add and edit forms.
- Category League selection from `/category-league/list-categoryLeague`.
- Match-day selection using checkboxes.
- Storage of selected days as an ordered numeric string, where `1` is Monday and `7` is Sunday.
- Redirection to the tournament list after a successful create or update.
- Validation that the end date is not earlier than the start date.
- Backend error messages displayed directly in the interface.

### Technology stack

- Angular 21
- TypeScript
- RxJS
- Angular Forms
- Angular Material
- Tailwind CSS
- Angular SSR
- Vitest
- Express

### Architecture

```text
src/
  app/
    core/
      guards/
      interceptors/
      services/
    environments/
    features/
      addresses/
      categories/
      countries/
      fields/
      fields-category/
      login/
      members/
      members-type/
      municipalities/
      menu/
      players/
      positions/
      states/
      teams/
      tournaments/
    shared/
      components/
      directives/
      models/
  main.ts
  main.server.ts
  server.ts
```

- `features/` contains routed pages and feature-specific components.
- `core/` contains authentication, guards, interceptors and API services.
- `shared/` contains reusable components, directives and TypeScript models.
- `*-ce` components implement create/edit forms.
- Core services encapsulate HTTP communication with the backend.
- Models define request and response structures.
- RxJS observables and async-pipe patterns are used for API data flows.
- Tailwind utility classes provide the shared visual style.

### Routing

The routes are configured in `src/app/app.routes.ts`. Protected catalog routes include:

- `/countries`
- `/states`
- `/municipalities`
- `/members-type`
- `/members`
- `/categories`
- `/positions`
- `/teams`
- `/fields`
- `/tournaments`

Create and edit routes follow the existing `*-form` and `edit-*` conventions.

### API configuration

Development API configuration:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/'
};
```

The production configuration is stored in `src/app/environments/environment.prod.ts`.

Tournament endpoints:

- `GET /tournaments/list-tournaments`
- `POST /tournaments/save-tournament`
- `GET /category-league/list-categoryLeague`

### Development setup

Requirements:

- Node.js compatible with Angular 21
- npm
- A backend API running at `http://localhost:8080/`

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm start
```

Open `http://localhost:4200/`.

### Build

```bash
npm run build
```

Build output is generated in `dist/`.

### Tests

```bash
npm test -- --watch=false
```

Angular unit tests use Vitest and use the `*.spec.ts` naming convention.

---

## Español

### Descripción

Aplicación frontend para administrar los catálogos e información operativa de una liga de fútbol. Permite acceder de forma autenticada a los módulos de países, estados, municipios, miembros, equipos, campos, categorías, posiciones y torneos.

La API de backend se consume por defecto desde `http://localhost:8080/`. Esta URL puede modificarse en `src/app/environments/environment.ts`.

### Funcionalidades

#### Autenticación y navegación

- Inicio de sesión.
- Rutas protegidas mediante `authGuard`.
- JWT almacenado en `sessionStorage`.
- Encabezados `Authorization: Bearer <token>` agregados automáticamente por el interceptor HTTP.
- Cierre de sesión y redirección al inicio de sesión ante respuestas `401` y `403`.
- Menú central de navegación para los módulos disponibles.

#### Catálogos disponibles

- Países.
- Estados.
- Municipios.
- Tipos de miembros.
- Miembros.
- Categorías.
- Posiciones.
- Equipos.
- Campos.
- Torneos.

#### Gestión de torneos

- Listado con `Tournament Name`, `Start Date`, `End Date`, `Match Days` y `Category League`.
- Conversión de los códigos de días almacenados a abreviaciones, por ejemplo `67` se muestra como `Sat-Sun`.
- Formularios para agregar y editar.
- Selección de Category League desde `/category-league/list-categoryLeague`.
- Selección de los días mediante checkboxes.
- Almacenamiento de los días como una cadena numérica ordenada, donde `1` es lunes y `7` es domingo.
- Redirección al listado después de crear o modificar.
- Validación de que la fecha final no sea anterior a la fecha inicial.
- Presentación directa de los mensajes de error devueltos por el backend.

### Tecnologías

- Angular 21
- TypeScript
- RxJS
- Angular Forms
- Angular Material
- Tailwind CSS
- Angular SSR
- Vitest
- Express

### Arquitectura

```text
src/
  app/
    core/
      guards/
      interceptors/
      services/
    environments/
    features/
      addresses/
      categories/
      countries/
      fields/
      fields-category/
      login/
      members/
      members-type/
      municipalities/
      menu/
      players/
      positions/
      states/
      teams/
      tournaments/
    shared/
      components/
      directives/
      models/
  main.ts
  main.server.ts
  server.ts
```

- `features/` contiene las páginas y componentes específicos de cada funcionalidad.
- `core/` contiene autenticación, guards, interceptores y servicios de API.
- `shared/` contiene componentes reutilizables, directivas y modelos TypeScript.
- Los componentes `*-ce` implementan formularios de creación y edición.
- Los servicios encapsulan la comunicación HTTP con el backend.
- Los modelos definen las estructuras de solicitud y respuesta.
- Se usan observables de RxJS y `async pipe` para consumir datos de API.
- Tailwind proporciona el estilo visual compartido.

### Rutas

Las rutas están configuradas en `src/app/app.routes.ts`. Las rutas protegidas incluyen:

- `/countries`
- `/states`
- `/municipalities`
- `/members-type`
- `/members`
- `/categories`
- `/positions`
- `/teams`
- `/fields`
- `/tournaments`

Las rutas de creación y edición siguen las convenciones `*-form` y `edit-*`.

### Configuración de API

Configuración del API de desarrollo:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/'
};
```

La configuración de producción se encuentra en `src/app/environments/environment.prod.ts`.

Endpoints de torneos:

- `GET /tournaments/list-tournaments`
- `POST /tournaments/save-tournament`
- `GET /category-league/list-categoryLeague`

### Preparación del entorno

Requisitos:

- Node.js compatible con Angular 21
- npm
- API backend ejecutándose en `http://localhost:8080/`

Instalar dependencias:

```bash
npm install
```

Iniciar el servidor de desarrollo:

```bash
npm start
```

Abrir `http://localhost:4200/`.

### Compilación

```bash
npm run build
```

Los archivos de compilación se generan en `dist/`.

### Pruebas

```bash
npm test -- --watch=false
```

Las pruebas unitarias usan Vitest y siguen la convención `*.spec.ts`.
