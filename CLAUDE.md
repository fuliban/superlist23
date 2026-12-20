# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Superlist23 is a shopping-list web app: Angular 22 with NgModules (a single `AppModule`; every component/pipe has `standalone: false`), Firebase 9 modular SDK (Firestore + Google Auth) and Materialize CSS. Templates use the `@if`/`@for` control flow. The app still runs on zone.js: `src/main.ts` passes `provideZoneChangeDetection()` explicitly, since Angular defaults to zoneless. Angular 22 made OnPush the default, so every component declares `changeDetection: ChangeDetectionStrategy.Eager` (keep it on new components: they mutate fields from Subjects and rely on zone.js). Code comments and TODOs are often in Spanish.

Requires **Node >= 24.15** (Angular 22 engines). `package-lock.json` is written by npm 11; npm 10 (Node 22) rejects it in `npm ci`. TypeScript 6 no longer accepts `baseUrl`; the absolute `src/...` imports resolve through `paths` in `tsconfig.json`.

## Commands

- `npm start` (`ng serve`): Vite-based dev server on http://localhost:4200
- `npm run build` (`ng build`): production build with the esbuild `@angular/build:application` builder, output in `dist/superlist23/browser`
- `npm run watch`: development build in watch mode
- `npm test` (`ng test`): Vitest with jsdom (`@angular/build:unit-test` builder, built from the `testing` build configuration in `angular.json`). Single run: `ng test --watch=false`. Spec globals come from `vitest/globals`, so use `toBe(true)` rather than Jasmine's `toBeTrue()`, and `vi.fn()`/`vi.spyOn` rather than `jasmine.createSpy`/`spyOn`.
- Single spec: `ng test --include src/path/to/file.spec.ts`
- No linter is configured. The production build warns that the 500 kB initial budget is exceeded (~710 kB); that warning is known.

## Deployment

- Firebase Hosting, project `superlist02`, static hosting: `firebase.json` serves `dist/superlist23/browser` and rewrites every route to `/index.html`.
- **A push to `main` deploys to production** (`.github/workflows/firebase-hosting-merge.yml`: Node 24, `npm ci && npm run build`, then `action-hosting-deploy`). A pull request gets a preview-channel URL.
- Manual deploy: the Firebase CLI is not installed globally, so use `npx firebase-tools` (from PowerShell on this machine; Git Bash shows no output). To test before publishing: `hosting:channel:deploy preview --expires 7d`, then `hosting:clone superlist02:preview superlist02:live`.
- Both `environment.ts` and `environment.development.ts` point at the **production** Firebase project, so a local `ng serve` reads and writes real data.

## Architecture

The code follows a clean/hexagonal layering. `src/app/` holds only Angular components, pipes, routing and `AppModule`. The old service layer (`src/app/services`, `src/app/models`) has been removed, so do not recreate services that talk to Firestore directly.

### Layers

- `src/domain/`: framework-agnostic core
  - `models/`: plain domain models (`ItemModel`, `ListModel`, `ProductModel`, `SectionModel`, `UserModel`, ...)
  - `repositories/`: abstract classes (`ListRepository`, `ProductRepository`, `UserRepository`, `HistoricRepository`) used as Angular DI tokens
  - `usecases/`: classes implementing `UseCase<Params, Result>` (`domain/base/use-case.ts`), whose `execute()` returns an RxJS `Observable`
  - `entities/`: root-provided state holders (`ActiveUser`, `ActiveList`, `ActiveSections`, `ItemsInActiveList`, `ItemsNotInActiveList`, `ItemsRecentlyPurchased`), each with a getter plus a `Subject` that broadcasts changes. A `Subject` does not replay its last value, so components read the getter first and then subscribe (see `AdminSectionsComponent` and `ProductSearchComponent`).
- `src/data/`: Firestore implementations of the domain repositories (`repositories/<name>/firebase-*-repo.ts`) with `entities/` and `mapper/`.
- `src/data/data.module.service.ts` (`DataModuleService`): a factory hub. Use cases are not DI-provided: components inject `DataModuleService` plus the repositories and entities they need, and build the use case on demand, e.g. `this.dataService.increaseQuantityFactory(this.listRepo).execute({item}).subscribe(...)`.
- `src/context/products/`: a bounded context for products (domain / application / infrastructure). It has its own `ProductRepository` (get, get by code, create, update) and an injectable `UsecaseFactory` (`createProductFactory`, `updateProductFactory`, `generateProductCodeFactory`...). It is registered in `app.module.ts` as `product_ProductRepository`, separate from `src/domain`'s `ProductRepository` (`list_ProductRepository`), so check which one you import.
- `src/infrastructure/`:
  - `auth-infr.service.ts`: on Google sign-in (`LoginProvider` / `google-auth-infr.service.ts`) it runs `UserLogin`, which loads the user and then `ChangeListUsecase` (sections and items) into the entities. `AuthInfrService.signOut()` must be used to log out (see below).
  - `presenter/presenter.ts` turns the entity Subjects into Observables. `presenter/angular-presenter.ts` (`AngularPresenter`) mirrors them into plain fields (`itemsInList`, `sections`, `user`...) plus the list/buy mode flag and the active `translator` (`getLanguage()` returns its code, "ES"/"EN"; the choice is saved in `localStorage` under `superlist.language` and restored on load). Whether Settings is open is read from the router URL (`AppComponent.onViewSettings`), not stored. Components inject it as `public presenter` and bind to it in templates.
  - `translator/`: abstract-factory i18n (`SpanishFactory` / `EnglishFactory`). Spanish is the default. Call the getters in templates (`presenter.translator.getSAVE()`); without parentheses the template prints the function's source.

Data flow: Firestore `onSnapshot` → repository → use case → entity `Subject.next()` → `Presenter` → `AngularPresenter` fields → templates.

### Firestore listeners and the session

Repositories return the `onSnapshot` unsubscribe function as the Observable teardown. `ChangeListUsecase` and `UserLogin` group their inner subscriptions and close them on unsubscribe. `AuthInfrService` keeps the `UserLogin` subscription. `signOut()` unsubscribes it, clears the entities (`UserLogoutUsecase`) and only then signs out of Firebase. Signing out with listeners still open makes them fail with `permission-denied`. Follow the same pattern for any new `onSnapshot`.

### Data model (Firestore)

Data is stored per user: `users/{uid}/products`, `users/{uid}/sections`, `users/{uid}/historical`. A product's `status` field drives the lists:
- `'P'`: in the shopping list.
- `'C'`: purchased. `lastBuy` is set, and "recently purchased" shows the last `RECENTLY_PURCHASED_MINUTES` (30).
- `''`: not in the list.

Firestore's `status != 'P'` query skips documents that have no `status` field, so new products are created with `status: ''`, `quantity: 0` and `lastBuy: null`. Purchasing also writes a `historical` record. Sections are matched by `name`, and `getSections` returns them sorted by `order`. Products store their section by name, so renaming a section must also update its products' `section` field: `ListRepository.renameSection` does both in one `writeBatch`. Section names go through `normalizeSectionName` (`src/domain/models/section-name.ts`). Product codes are generated from the description (`LECENT01`, `LECENT02`...) by `GenerateProductCodeUsecase`.

### Authentication

- Sign-in: `LoginComponent` → `AuthInfrService.signIn()` → `LoginProvider.signIn()`, which `GoogleAuthInfrService` implements with the Google popup. A popup the user closed is not treated as an error. The session then starts in the `onSignIn()` handler of `AuthInfrService`.
- `AuthGuard` (`src/infrastructure/auth.guard.ts`) protects every route except `''`. It takes the first value of `LoginProvider.onSignIn()`, i.e. the session Firebase restores after a reload, and redirects to `/` (the login) when nobody is signed in.

### Wiring and conventions

- Bindings from repository to Firebase implementation live in `src/app/app.module.ts` `providers`. Factory providers there must list every constructor dependency in `deps`.
- Each Firebase repository/service calls `initializeApp(environment.firebaseConfig)` itself.
- In `@for`, track by a stable key (`track item.product.uid`, `track section.name`), never by the object itself: every snapshot replaces the entity arrays with new objects, so tracking by identity rebuilds the whole list's DOM. A list of plain strings (the section names in `ProductDetailComponent`) can track the value itself.
- Fonts: body text in Fredoka, self-hosted in `src/assets/fonts` with its `@font-face` (and a `size-adjust` that makes it a little larger than Roboto) inline in `src/index.html`; titles and buttons in Kufam, from Google Fonts.
- Only Materialize's **CSS** is loaded (from a CDN in `src/index.html`, with Material Icons and fonts); there is no Materialize JS or jQuery, so do not use `M.*`. Notifications go through `ToastService.show(text)` (`src/app/toast/`, rendered once by `<app-toasts>` in `AppComponent`). The product search (`ProductSearchComponent`, pure `findSuggestions()`) and the section menu in `ProductDetailComponent` are plain Angular.
- Colours come from the role-based variables in `src/styles.css` `:root` (`--bg`, `--surface`, `--header`, `--toolbar`, `--category`, `--card`, `--accent`/`--accent-pressed`, `--text`, `--text-secondary`, `--text-on-dark`, `--border`) and their classes (`bgHeader`, `bgCategory`, `btn-accent`, `fgAccent`, `fgSecondary`, `fgOnDark`). Do not add literal colours. `styles.css` also recolours Materialize widgets that keep their own teal (inputs, checkboxes, switches, spinner, `nav`).

## Tests

Most specs only check that a component or service can be created. `src/testing/test-providers.ts` provides:
- `TEST_PROVIDERS`: fake repositories that never touch Firebase, plus the router.
- `TEST_ITEM`: a sample `ItemModel` for components with an `item` input.

A spec that `new`s an interface or an abstract class does not compile; delete such stubs rather than keeping them. `generate-product-code.usecase.spec.ts` is the reference for real use-case tests: an in-memory repository and a real `ActiveUser`.

## Local environment gotchas

- The repo lives inside Dropbox. While Dropbox syncs it can lock `dist/` (`EPERM` on build) or `.git/index`, and it breaks the Vite dev cache: if the browser gets `504 (Outdated Optimize Dep)`, stop `ng serve`, delete `.angular/cache` and restart.
- When an `ng update` is run, check afterwards that `node_modules/@angular/core` really has the new version: an interrupted install has exited 0 before.
