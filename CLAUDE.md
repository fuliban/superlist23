# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Superlist23 is a shopping-list web app built with Angular 15 (NgModule-based, not standalone components), Firebase 9 modular SDK (Firestore + Google Auth) and Materialize CSS. Code comments and TODOs are often in Spanish.

## Commands

- `npm start` (`ng serve`): dev server on http://localhost:4200
- `npm run build` (`ng build`): production build to `dist/superlist23`
- `npm test` (`ng test`): Karma + Jasmine unit tests (Chrome)
- Single spec: `ng test --include src/path/to/file.spec.ts` (or temporarily use `fdescribe`/`fit`)
- No linter is configured.

Deployment: GitHub Actions (`.github/workflows/`) run `npm ci && npm run build` and deploy to Firebase Hosting project `superlist02` on push to `main` (live) and on PRs (preview channel). The `.firebase/` directory holds Firebase CLI cache/build output and is not source.

## Architecture

The code is midway through a migration from a classic Angular service layer to a clean/hexagonal architecture. Both styles coexist.

### New layered architecture (preferred for new work)

- `src/domain/`: framework-agnostic core
  - `models/`: plain domain models (`ItemModel`, `ListModel`, `ProductModel`, `SectionModel`, `UserModel`, ...)
  - `repositories/`: abstract classes (`ListRepository`, `ProductRepository`, `UserRepository`, `HistoricRepository`) used as Angular DI tokens
  - `usecases/`: classes implementing `UseCase<Params, Result>` (`domain/base/use-case.ts`), whose `execute()` returns an RxJS `Observable`
  - `entities/`: root-provided state holders (`ActiveUser`, `ActiveList`, `ActiveSections`, `ItemsInActiveList`, `ItemsNotInActiveList`, `ItemsRecentlyPurchased`), each exposing a `Subject` that broadcasts changes
- `src/data/`: Firestore implementations of the domain repositories (`repositories/<name>/firebase-*-repo.ts`) with `entities/` (Firestore shapes) and `mapper/` (entity to model, via `src/base/utils/mapper.ts`). Repos use `onSnapshot` for realtime streams.
- `src/data/data.module.service.ts` (`DataModuleService`): a factory hub. Use cases are not DI-provided; components inject `DataModuleService` plus the repositories they need and build the use case on demand, e.g. `this.dataService.increaseQuantityFactory(this.listRepo).execute({item}).subscribe(...)`.
- `src/infrastructure/`:
  - `auth-infr.service.ts` + `base/login-provider.ts` / `google-auth-infr.service.ts`: on Google sign-in, runs the `UserLogin` use case, which loads the user, list, sections and items into the domain entities
  - `presenter/presenter.ts` turns the entity Subjects into Observables. `presenter/angular-presenter.ts` (`AngularPresenter`) subscribes to them and exposes plain fields (`itemsInList`, `sections`, ...) plus UI mode flags (list vs buy mode, settings mode) and the active `translator`. Components inject `AngularPresenter` as `public presenter` and bind to it in templates.
  - `translator/`: abstract-factory i18n (`SpanishFactory` / `EnglishFactory`); Spanish is the default.
- `src/context/products/`: a newer bounded-context slice (domain / application / infrastructure) for products with its own `ProductRepository`. It is registered in `app.module.ts` under the alias `product_ProductRepository`, separate from `src/domain`'s `ProductRepository` (alias `list_ProductRepository`), so watch which one you import.

Data flow: Firestore → repository (`onSnapshot`) → use case → domain entity `Subject.next()` → `Presenter` → `AngularPresenter` fields → component templates.

### Legacy layer (being phased out)

- `src/app/services/` (`ProductService`, `HistoricalService`, `AuthService`, `TranslateService`) and `src/app/aplication/*.service.ts` call Firestore directly and use the old `src/app/models/*`. Much of this code is commented out with `//todo` markers.
- `AuthGuard` (`src/app/services/auth.guard.ts`) protects all routes except `''`.

### Wiring and conventions

- All DI bindings for repositories → Firebase implementations live in `src/app/app.module.ts` `providers`. Add new repository bindings there.
- Each Firebase repo/service calls `initializeApp(environment.firebaseConfig)` itself. Config is in `src/environments/environment*.ts`.
- Firestore layout is per user: `users/{uid}/products`, `users/{uid}/sections`, `users/{uid}/historical`. "Purchasing" an item removes it from the list and writes a historical record.
- Materialize CSS/JS, Material Icons and fonts are loaded from CDNs in `src/index.html` (not via angular.json). Components access Materialize through `declare var M: any` (e.g. `M.toast(...)`).
- Most `*.spec.ts` files are default CLI-generated stubs.
