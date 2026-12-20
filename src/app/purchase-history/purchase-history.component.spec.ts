import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TEST_PROVIDERS } from 'src/testing/test-providers';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ItemsNotInActiveList } from 'src/domain/entities/items-not-in-active-list';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { UserModel } from 'src/domain/models/user-model';
import { TEST_ITEM } from 'src/testing/test-providers';

import { PurchaseHistoryComponent } from './purchase-history.component';
import { ProductThumbComponent } from '../product-thumb/product-thumb.component';

describe('PurchaseHistoryComponent', () => {
  let fixture: ComponentFixture<PurchaseHistoryComponent>;
  let historicRepo: HistoricRepository;
  const rows = () => Array.from(fixture.nativeElement.querySelectorAll('.historyEntry')) as HTMLElement[];
  const text = (el: Element | null) => el?.textContent?.trim();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseHistoryComponent, ProductThumbComponent ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    TestBed.inject(ActiveUser).setUser(<UserModel>{id: 'user-1'});
    TestBed.inject(ItemsNotInActiveList).setItemsNotInActiveList([TEST_ITEM]);
    historicRepo = TestBed.inject(HistoricRepository);
  });

  it('shows the 100 most recent purchases with the product name and the date', () => {
    const spy = vi.spyOn(historicRepo, 'getRecentHistorical').mockReturnValue(of([
      {productid: 'product-1', productcode: 'P1', userid: 'user-1', date: new Date(2026, 11, 19, 9, 5)},
    ]));
    fixture = TestBed.createComponent(PurchaseHistoryComponent);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledWith({userid: 'user-1', limit: 100});
    expect(text(fixture.nativeElement.querySelector('h5'))).toBe('HISTORIAL DE COMPRAS');
    expect(rows().length).toBe(1);
    expect(text(rows()[0].querySelector('.description'))).toBe('Test product');
    expect(text(rows()[0].querySelector('.date'))).toBe('19/12/2026 09:05');
    expect(fixture.nativeElement.querySelector('.empty')).toBeNull();
  });

  it('says so when there are no purchases yet', () => {
    vi.spyOn(historicRepo, 'getRecentHistorical').mockReturnValue(of([]));
    fixture = TestBed.createComponent(PurchaseHistoryComponent);
    fixture.detectChanges();

    expect(rows().length).toBe(0);
    expect(text(fixture.nativeElement.querySelector('.empty'))).toBe('Todavía no hay compras en el historial');
  });

  it('shows nothing while the history is loading', () => {
    fixture = TestBed.createComponent(PurchaseHistoryComponent);
    fixture.detectChanges();

    expect(rows().length).toBe(0);
    expect(fixture.nativeElement.querySelector('.empty')).toBeNull();
  });
});
