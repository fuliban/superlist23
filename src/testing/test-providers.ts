import { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter } from '@angular/router';
import { EMPTY, NEVER, Observable } from 'rxjs';

import { UserRepository } from 'src/domain/repositories/user.repository';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { ProductRepository as ListProductRepository } from 'src/domain/repositories/product.repository';
import { ProductRepository as ContextProductRepository } from 'src/context/products/domain/repositories/product.repository';
import { LoginProvider } from 'src/infrastructure/base/login-provider';
import { ItemModel } from 'src/domain/models/item-model';

// Test doubles for the abstract repositories that AppModule binds to Firebase.
// They never emit, so specs can build components/services without touching Firestore or Auth.

class FakeUserRepository extends UserRepository {
  createUser(): Observable<never> { return EMPTY; }
}

class FakeListRepository extends ListRepository {
  getSections(): Observable<never> { return EMPTY; }
  saveSectionsOrder(): Observable<never> { return EMPTY; }
  createSection(): Observable<never> { return EMPTY; }
  renameSection(): Observable<never> { return EMPTY; }
  getItemsInList(): Observable<never> { return EMPTY; }
  getItemsNotInList(): Observable<never> { return EMPTY; }
  getItemsRecentlyPurchased(): Observable<never> { return EMPTY; }
  addItemToList(): Observable<never> { return EMPTY; }
  removeItemFromList(): Observable<never> { return EMPTY; }
  purchaseItem(): Observable<never> { return EMPTY; }
  increaseQuantity(): Observable<never> { return EMPTY; }
  decreaseQuantity(): Observable<never> { return EMPTY; }
}

class FakeHistoricRepository extends HistoricRepository {
  createHistorical(): Observable<never> { return EMPTY; }
}

class FakeListProductRepository extends ListProductRepository {
  markAsFavourite(): Observable<never> { return EMPTY; }
}

class FakeContextProductRepository extends ContextProductRepository {
  getProduct(): Observable<never> { return EMPTY; }
  getProductByCode(): Observable<never> { return EMPTY; }
  createProduct(): Observable<never> { return EMPTY; }
  updateProduct(): Observable<never> { return EMPTY; }
}

class FakeLoginProvider extends LoginProvider {
  onSignIn(): Observable<never> { return NEVER; }
  signIn(): Promise<void> { return Promise.resolve(); }
  signOut(): Promise<void> { return Promise.resolve(); }
}

// Sample item for components with a required `item` @Input.
export const TEST_ITEM: ItemModel = {
  useruid: 'user-1',
  listName: 'main',
  quantity: 1,
  order: 0,
  product: {
    uid: 'product-1',
    code: 'P1',
    description: 'Test product',
    photo: '',
    useruid: 'user-1',
    sectionName: 'Section',
    lastBuy: undefined,
    favourite: false,
  },
};

// Materialize is loaded from a CDN in index.html, so the global `M` does not exist under Karma.
export function installMaterializeStub(): void {
  (window as any).M = {
    toast: () => {},
    Dropdown: {
      init: () => ({}),
    },
    Autocomplete: {
      init: () => ({ updateData: () => {} }),
      getInstance: () => ({ updateData: () => {}, close: () => {} }),
    },
  };
}

export const TEST_PROVIDERS: (Provider | EnvironmentProviders)[] = [
  provideRouter([]),
  { provide: UserRepository, useClass: FakeUserRepository },
  { provide: ListRepository, useClass: FakeListRepository },
  { provide: HistoricRepository, useClass: FakeHistoricRepository },
  { provide: ListProductRepository, useClass: FakeListProductRepository },
  { provide: ContextProductRepository, useClass: FakeContextProductRepository },
  { provide: LoginProvider, useClass: FakeLoginProvider },
];
