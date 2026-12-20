import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { TEST_ITEM, TEST_PROVIDERS } from 'src/testing/test-providers';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ItemsNotInActiveList } from 'src/domain/entities/items-not-in-active-list';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { HistoricModel } from 'src/domain/models/historic-model';
import { UserModel } from 'src/domain/models/user-model';

import { FrequentProductsComponent } from './frequent-products.component';
import { ProductThumbComponent } from '../product-thumb/product-thumb.component';

// A purchase `daysAgo` days ago, of TEST_ITEM unless another product is given.
const bought = (daysAgo: number, productid = 'product-1', productcode = 'P1'): HistoricModel => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return {productid, productcode, userid: 'user-1', date};
};

const LEMON = {...TEST_ITEM, product: {...TEST_ITEM.product, uid: 'product-2', code: 'LIMON01', description: 'Limón'}};

describe('FrequentProductsComponent', () => {
  let fixture: ComponentFixture<FrequentProductsComponent>;
  let historicRepo: HistoricRepository;
  const rows = () => Array.from(fixture.nativeElement.querySelectorAll('.frequentEntry')) as HTMLElement[];
  const text = (el: Element | null) => el?.textContent?.trim();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FrequentProductsComponent, ProductThumbComponent ],
      imports: [ FormsModule ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    TestBed.inject(ActiveUser).setUser(<UserModel>{id: 'user-1'});
    TestBed.inject(ItemsNotInActiveList).setItemsNotInActiveList([TEST_ITEM, LEMON]);
    historicRepo = TestBed.inject(HistoricRepository);
  });

  it('shows each product with how often it is bought and when it was last bought', () => {
    vi.spyOn(historicRepo, 'getHistoricalSince').mockReturnValue(of([17, 10, 3].map(d => bought(d))));
    fixture = TestBed.createComponent(FrequentProductsComponent);
    fixture.detectChanges();

    expect(text(fixture.nativeElement.querySelector('h5'))).toBe('PRODUCTOS FRECUENTES');
    expect(rows().length).toBe(1);
    expect(text(rows()[0].querySelector('.description'))).toBe('Test product');
    expect(text(rows()[0].querySelector('.every'))).toBe('cada 7 días');
    expect(text(rows()[0].querySelector('.last span'))).toBe('Última compra: hace 3 días');
  });

  it('shows the recent purchases of a product when it is tapped, and hides them on a second tap', () => {
    vi.spyOn(historicRepo, 'getHistoricalSince').mockReturnValue(of([17, 10, 3].map(d => bought(d))));
    fixture = TestBed.createComponent(FrequentProductsComponent);
    fixture.detectChanges();
    const purchases = () => Array.from(fixture.nativeElement.querySelectorAll('.purchases li')) as HTMLElement[];
    const summary = rows()[0].querySelector('.summary') as HTMLElement;
    expect(purchases().length).toBe(0);

    summary.click();
    fixture.detectChanges();
    expect(purchases().length).toBe(3);
    expect(purchases().map(li => text(li.querySelector('.gap')))).toEqual(['7 días después', '7 días después', undefined]);
    expect(text(purchases()[0].querySelector('.date'))).toMatch(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);

    summary.click();
    fixture.detectChanges();
    expect(purchases().length).toBe(0);
  });

  describe('search', () => {
    const descriptions = () => rows().map(row => text(row.querySelector('.description')));
    const search = async (value: string) => {
      const input = fixture.nativeElement.querySelector('.searchInput') as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await fixture.whenStable();
    };

    beforeEach(async () => {
      vi.spyOn(historicRepo, 'getHistoricalSince').mockReturnValue(of([
        ...[17, 10, 3].map(d => bought(d)),
        ...[6, 4, 2].map(d => bought(d, 'product-2', 'LIMON01')),
      ]));
      fixture = TestBed.createComponent(FrequentProductsComponent);
      fixture.detectChanges();
      await fixture.whenStable();
    });

    it('shows only the products whose name contains the text, ignoring case and accents', async () => {
      expect(descriptions()).toEqual(['Limón', 'Test product']);

      await search('LIMON');
      expect(descriptions()).toEqual(['Limón']);
    });

    it('shows every product again with the clear button', async () => {
      await search('limón');
      (fixture.nativeElement.querySelector('.clearButton') as HTMLElement).click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(descriptions()).toEqual(['Limón', 'Test product']);
      expect((fixture.nativeElement.querySelector('.searchInput') as HTMLInputElement).value).toBe('');
      expect(fixture.nativeElement.querySelector('.clearButton')).toBeNull();
    });

    it('says when nothing matches and offers to show every product', async () => {
      await search('xyz');
      expect(rows().length).toBe(0);
      expect(text(fixture.nativeElement.querySelector('.empty'))).toBe('Ningún producto coincide con la búsqueda');

      (fixture.nativeElement.querySelector('.empty + a') as HTMLElement).click();
      fixture.detectChanges();
      expect(descriptions()).toEqual(['Limón', 'Test product']);
    });
  });

  it('says so when no product has enough purchases', () => {
    vi.spyOn(historicRepo, 'getHistoricalSince').mockReturnValue(of([10, 3].map(d => bought(d))));
    fixture = TestBed.createComponent(FrequentProductsComponent);
    fixture.detectChanges();

    expect(rows().length).toBe(0);
    expect(text(fixture.nativeElement.querySelector('.empty'))).toBe('Todavía no hay productos comprados al menos 3 días distintos en el último año');
  });
});
