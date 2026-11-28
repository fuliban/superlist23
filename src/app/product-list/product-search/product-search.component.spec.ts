import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TEST_ITEM, TEST_PROVIDERS } from 'src/testing/test-providers';
import { ItemModel } from 'src/domain/models/item-model';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

import { findSuggestions, ProductSearchComponent } from './product-search.component';

const itemWith = (uid: string, description: string): ItemModel =>
  ({ ...TEST_ITEM, product: { ...TEST_ITEM.product, uid, description } });

const ITEMS = [
  itemWith('1', 'Limón'),
  itemWith('2', 'Leche entera'),
  itemWith('3', 'Leche desnatada'),
  itemWith('4', 'Pan'),
  itemWith('5', ''),
];

describe('findSuggestions', () => {
  it('waits for the minimum number of characters', () => {
    expect(findSuggestions(ITEMS, 'le', 3)).toEqual([]);
    expect(findSuggestions(ITEMS, '  le  ', 3)).toEqual([]);
  });

  it('finds text anywhere in the description, sorted by description', () => {
    const found = findSuggestions(ITEMS, 'ech', 3).map(s => s.item.product.uid);
    expect(found).toEqual(['3', '2']);
  });

  it('ignores case and accents and keeps the original text for the highlight', () => {
    const [limon] = findSuggestions(ITEMS, 'LIMON', 3);
    expect(limon.item.product.uid).toBe('1');
    expect([limon.before, limon.match, limon.after]).toEqual(['', 'Limón', '']);

    const [entera] = findSuggestions(ITEMS, 'ente', 3);
    expect([entera.before, entera.match, entera.after]).toEqual(['Leche ', 'ente', 'ra']);
  });
});

describe('ProductSearchComponent', () => {
  let component: ProductSearchComponent;
  let fixture: ComponentFixture<ProductSearchComponent>;
  const options = () => Array.from(fixture.nativeElement.querySelectorAll('li')) as HTMLElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductSearchComponent ],
      imports: [ FormsModule ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    TestBed.inject(AngularPresenter).itemsNotInList = ITEMS;
    fixture = TestBed.createComponent(ProductSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows the matching products with the match highlighted', () => {
    component.onQueryChange('lech');
    fixture.detectChanges();

    expect(options().map(li => li.textContent?.trim())).toEqual(['Leche desnatada', 'Leche entera']);
    expect(options()[0].querySelector('.match')?.textContent).toBe('Lech');
  });

  it('moves through the suggestions with the arrow keys and closes with Escape', () => {
    component.onQueryChange('lech');
    const key = (key: string) => component.onKeydown(new KeyboardEvent('keydown', { key }));

    key('ArrowDown');
    expect(component.highlighted).toBe(0);
    key('ArrowDown');
    key('ArrowDown');
    expect(component.highlighted).toBe(0);
    key('ArrowUp');
    expect(component.highlighted).toBe(1);

    key('Escape');
    fixture.detectChanges();
    expect(options().length).toBe(0);
  });

  it('closes the list when a product is picked', () => {
    component.onQueryChange('pan');
    fixture.detectChanges();
    options()[0].click();
    fixture.detectChanges();
    expect(options().length).toBe(0);
  });
});
