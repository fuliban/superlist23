import { BehaviorSubject, Observable, of } from 'rxjs';
import { HistoricRepository } from '../repositories/historic.repository';
import { HistoricModel } from '../models/historic-model';
import { ItemModel } from '../models/item-model';
import { UserModel } from '../models/user-model';
import { ActiveUser } from '../entities/active-user';
import { ItemsInActiveList } from '../entities/items-in-active-list';
import { ItemsNotInActiveList } from '../entities/items-not-in-active-list';
import { FrequentProduct, GetFrequentProductsUsecase } from './get-frequent-products.usecase';

const NOW = new Date(2026, 11, 19, 20, 0);

class StreamingHistoricRepository extends HistoricRepository {
  records = new BehaviorSubject<HistoricModel[]>([]);
  requests: {userid:string, since:Date}[] = [];

  getHistoricalSince(params:{userid:string, since:Date}): Observable<HistoricModel[]> {
    this.requests.push(params);
    return this.records;
  }
  getRecentHistorical(): Observable<HistoricModel[]> { return of([]); }
  createHistorical(): Observable<boolean> { return of(true); }
  deleteHistorical(): Observable<boolean> { return of(true); }
}

const bought = (productid:string, productcode:string, daysAgo:number): HistoricModel =>
  ({productid, productcode, userid:'user-1', date:new Date(2026, 11, 19 - daysAgo, 10, 0)});

const item = (uid:string, code:string, description:string): ItemModel => ({
  useruid:'user-1', listName:'main', quantity:1, order:0,
  product:{uid, code, description, photo:'', useruid:'user-1', sectionName:'', lastBuy:undefined, favourite:false},
});

describe('GetFrequentProductsUsecase', () => {
  let repo: StreamingHistoricRepository;
  let itemsNotInList: ItemsNotInActiveList;
  let usecase: GetFrequentProductsUsecase;
  let emitted: FrequentProduct[][];

  beforeEach(() => {
    repo = new StreamingHistoricRepository();
    const activeUser = new ActiveUser();
    activeUser.setUser(<UserModel>{id:'user-1'});
    itemsNotInList = new ItemsNotInActiveList();
    usecase = new GetFrequentProductsUsecase(repo, activeUser, new ItemsInActiveList(), itemsNotInList, () => NOW);
    emitted = [];
  });

  it('reads the history of the last year', () => {
    usecase.execute().subscribe(products => emitted.push(products));

    expect(repo.requests).toEqual([{userid:'user-1', since:new Date(NOW.getTime() - 365*24*60*60*1000)}]);
  });

  it('gives each frequent product its name and frequency, and updates when the history changes', () => {
    itemsNotInList.setItemsNotInActiveList([item('milk', 'LECHE01', 'Leche entera')]);
    repo.records.next([14, 7, 0].map(d => bought('milk', 'LECHE01', d)));

    usecase.execute().subscribe(products => emitted.push(products));

    const [milk] = emitted[emitted.length-1];
    expect(milk.description).toBe('Leche entera');
    expect(milk.everyDays).toBeCloseTo(7, 6);

    repo.records.next([]);
    expect(emitted[emitted.length-1]).toEqual([]);
  });

  it('carries the photo of each product', () => {
    const milk = item('milk', 'LECHE01', 'Leche entera');
    milk.product.photo = 'https://example.com/milk.jpg';
    itemsNotInList.setItemsNotInActiveList([milk]);
    repo.records.next([14, 7, 0].map(d => bought('milk', 'LECHE01', d)));

    usecase.execute().subscribe(products => emitted.push(products));

    expect(emitted[emitted.length-1][0].photo).toBe('https://example.com/milk.jpg');
  });

  it('closes the history stream when unsubscribed', () => {
    usecase.execute().subscribe().unsubscribe();

    expect(repo.records.observed).toBe(false);
  });
});
