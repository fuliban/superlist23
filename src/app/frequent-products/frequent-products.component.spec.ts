import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TEST_ITEM, TEST_PROVIDERS } from 'src/testing/test-providers';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ItemsNotInActiveList } from 'src/domain/entities/items-not-in-active-list';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { HistoricModel } from 'src/domain/models/historic-model';
import { UserModel } from 'src/domain/models/user-model';

import { FrequentProductsComponent } from './frequent-products.component';

// A purchase of TEST_ITEM `daysAgo` days ago.
const bought = (daysAgo: number): HistoricModel => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return {productid: 'product-1', productcode: 'P1', userid: 'user-1', date};
};

describe('FrequentProductsComponent', () => {
  let fixture: ComponentFixture<FrequentProductsComponent>;
  let historicRepo: HistoricRepository;
  const rows = () => Array.from(fixture.nativeElement.querySelectorAll('.frequentEntry')) as HTMLElement[];
  const text = (el: Element | null) => el?.textContent?.trim();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FrequentProductsComponent ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    TestBed.inject(ActiveUser).setUser(<UserModel>{id: 'user-1'});
    TestBed.inject(ItemsNotInActiveList).setItemsNotInActiveList([TEST_ITEM]);
    historicRepo = TestBed.inject(HistoricRepository);
  });

  it('shows each product with how often it is bought and when it was last bought', () => {
    vi.spyOn(historicRepo, 'getHistoricalSince').mockReturnValue(of([17, 10, 3].map(bought)));
    fixture = TestBed.createComponent(FrequentProductsComponent);
    fixture.detectChanges();

    expect(rows().length).toBe(1);
    expect(text(rows()[0].querySelector('.description'))).toBe('Test product');
    expect(text(rows()[0].querySelector('.every'))).toBe('cada 7 días');
    expect(text(rows()[0].querySelector('.last span'))).toBe('Última compra: hace 3 días');
  });

  it('shows the recent purchases of a product when it is tapped, and hides them on a second tap', () => {
    vi.spyOn(historicRepo, 'getHistoricalSince').mockReturnValue(of([17, 10, 3].map(bought)));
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

  it('says so when no product has enough purchases', () => {
    vi.spyOn(historicRepo, 'getHistoricalSince').mockReturnValue(of([10, 3].map(bought)));
    fixture = TestBed.createComponent(FrequentProductsComponent);
    fixture.detectChanges();

    expect(rows().length).toBe(0);
    expect(text(fixture.nativeElement.querySelector('.empty'))).toBe('Todavía no hay productos comprados al menos 3 días distintos en el último año');
  });
});
