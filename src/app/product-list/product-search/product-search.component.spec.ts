import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TEST_ITEM, TEST_PROVIDERS } from 'src/testing/test-providers';
import { ItemModel } from 'src/domain/models/item-model';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';
import { of } from 'rxjs';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ActiveList } from 'src/domain/entities/active-list';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { ToastService } from 'src/app/toast/toast.service';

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

    expect(options().map(li => li.textContent?.trim())).toEqual(['Leche desnatada (Section)', 'Leche entera (Section)']);
    expect(options()[0].querySelector('.match')?.textContent).toBe('Lech');
  });

  it('shows the section of each product in brackets, and nothing when it has none', () => {
    const lettuce = itemWith('6', 'Lechuga');
    lettuce.product.sectionName = '';
    TestBed.inject(AngularPresenter).itemsNotInList = [ITEMS[1], lettuce];
    component.onQueryChange('lech');
    fixture.detectChanges();

    expect(options().map(li => li.textContent?.trim())).toEqual(['Leche entera (Section)', 'Lechuga']);
    expect(options()[1].querySelector('.sectionName')).toBeNull();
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

describe('ProductSearchComponent picking a product', () => {
  let component: ProductSearchComponent;
  let listRepo: ListRepository;
  let historicRepo: HistoricRepository;
  let toast: ToastService;
  const pan = findSuggestions(ITEMS, 'pan', 3)[0];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductSearchComponent ],
      imports: [ FormsModule ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    TestBed.inject(ActiveUser).setUser({ id: 'user-1', email: '', photo: '', name: '' });
    TestBed.inject(ActiveList).setList({ name: 'main', useruid: 'user-1', sectionsName: [] });
    listRepo = TestBed.inject(ListRepository);
    historicRepo = TestBed.inject(HistoricRepository);
    toast = TestBed.inject(ToastService);
    vi.spyOn(listRepo, 'addItemToList').mockReturnValue(of(true));
    vi.spyOn(listRepo, 'purchaseItem').mockReturnValue(of(true));
    vi.spyOn(historicRepo, 'createHistorical').mockReturnValue(of(true));
    vi.spyOn(toast, 'show');

    component = TestBed.createComponent(ProductSearchComponent).componentInstance;
    component.query = 'pan';
  });

  it('in list mode only adds the product to the list', () => {
    component.select(pan);

    expect(listRepo.addItemToList).toHaveBeenCalledWith({ productid: '4', userid: 'user-1', listname: 'main' });
    expect(listRepo.purchaseItem).not.toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalledWith('Producto añadido a la lista');
    expect(component.query).toBe('');
  });

  it('in buy mode adds the product to the list and then purchases it', () => {
    component.mode = 'buy';
    component.select(pan);

    expect(listRepo.addItemToList).toHaveBeenCalledWith({ productid: '4', userid: 'user-1', listname: 'main' });
    expect(listRepo.purchaseItem).toHaveBeenCalledWith(expect.objectContaining({ productid: '4', userid: 'user-1' }));
    expect(historicRepo.createHistorical).toHaveBeenCalledWith(expect.objectContaining({ productid: '4' }));
    expect(toast.show).toHaveBeenCalledWith('Producto comprado');
    expect(component.query).toBe('');
  });

  it('in buy mode does not purchase when adding to the list fails', () => {
    vi.mocked(listRepo.addItemToList).mockReturnValue(of(false));
    component.mode = 'buy';
    component.select(pan);

    expect(listRepo.purchaseItem).not.toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalledWith('ERROR');
    expect(component.query).toBe('pan');
  });
});
