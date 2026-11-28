# Superlist23

Aplicación web de lista de la compra. Cada usuario entra con su cuenta de Google y tiene sus propios productos, organizados en secciones.

- **Modo lista:** buscar productos y añadirlos a la lista, con favoritos por sección.
- **Modo compra:** marcar los productos como comprados. Los comprados en los últimos 30 minutos se pueden recuperar.
- **Secciones:** crear, renombrar y ordenar las secciones del supermercado.
- **Idioma:** español (por defecto) e inglés, desde los ajustes.

## Tecnología

- Angular 22 con NgModules y zone.js
- Firebase 9 (SDK modular): Firestore y autenticación con Google
- Materialize CSS (solo la hoja de estilos, cargada desde un CDN)
- Vitest con jsdom para los tests
- Firebase Hosting para el despliegue

## Requisitos

- Node.js 24.15 o superior y npm 11. Con npm 10, `npm ci` rechaza `package-lock.json`.

## Desarrollo

```bash
npm ci
npm start        # servidor de desarrollo en http://localhost:4200
```

> **Atención:** las dos configuraciones de entorno (`environment.ts` y `environment.development.ts`) apuntan al proyecto de Firebase de **producción**. En local se leen y escriben datos reales.

| Comando | Qué hace |
| --- | --- |
| `npm start` | Servidor de desarrollo (Vite) |
| `npm run build` | Build de producción en `dist/superlist23/browser` |
| `npm run watch` | Build de desarrollo que se regenera al guardar |
| `npm test` | Tests con Vitest en modo watch |
| `npx ng test --watch=false` | Tests una sola vez |
| `npx ng test --include src/ruta/al/fichero.spec.ts` | Un solo fichero de tests |

El build de producción avisa de que el bundle inicial supera el presupuesto de 500 kB; es un aviso conocido.

## Despliegue

La aplicación se publica en Firebase Hosting (proyecto `superlist02`) mediante GitHub Actions:

- **Pull request:** se publica una preview en un canal temporal (7 días) y la URL aparece como comentario en el PR.
- **Push a `main`:** se publica directamente en **producción**.

Despliegue manual con la CLI de Firebase:

```bash
npx firebase-tools hosting:channel:deploy preview --expires 7d   # preview
npx firebase-tools hosting:clone superlist02:preview superlist02:live   # pasar la preview a producción
```

## Arquitectura

El código sigue una arquitectura limpia (hexagonal):

| Carpeta | Contenido |
| --- | --- |
| `src/app/` | Componentes, pipes, rutas y `AppModule` |
| `src/domain/` | Modelos, repositorios abstractos, casos de uso y entidades de estado, sin dependencias de Angular ni Firebase |
| `src/data/` | Implementaciones de los repositorios con Firestore |
| `src/context/products/` | Contexto propio para la gestión de productos |
| `src/infrastructure/` | Autenticación, presentador para las plantillas y traducciones |

Los datos fluyen desde Firestore (`onSnapshot`) hacia los repositorios, los casos de uso y las entidades, y de ahí al presentador que usan las plantillas.

En Firestore los datos se guardan por usuario: `users/{uid}/products`, `users/{uid}/sections` y `users/{uid}/historical`.

Hay más detalle sobre la arquitectura y las convenciones del código en [CLAUDE.md](CLAUDE.md).
