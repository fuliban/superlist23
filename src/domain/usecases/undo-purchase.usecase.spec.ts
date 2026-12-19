import { firstValueFrom, Observable, of } from 'rxjs';
import { ListRepository } from '../repositories/list.repository';
import { HistoricRepository } from '../repositories/historic.repository';
import { ItemModel } from '../models/item-model';
import { UndoPurchaseUsecase } from './undo-purchase.usecase';

const PURCHASE_DATE = new Date('2026-12-19T10:00:00Z');

class RecordingListRepository extends ListRepository {
  added: {productid:string, userid:string, listname:string}[] = [];
  constructor(private succeed=true) { super(); }

  addItemToList(params:{productid:string, userid:string, listname:string}): Observable<boolean> {
    this.added.push(params);
    return of(this.succeed);
  }

  getSections(): Observable<never[]> { return of([]); }
  saveSectionsOrder(): Observable<boolean> { return of(true); }
  createSection(): Observable<boolean> { return of(true); }
  renameSection(): Observable<boolean> { return of(true); }
  getItemsInList(): Observable<ItemModel[]> { return of([]); }
  getItemsNotInList(): Observable<ItemModel[]> { return of([]); }
  getItemsRecentlyPurchased(): Observable<ItemModel[]> { return of([]); }
  removeItemFromList(): Observable<boolean> { return of(true); }
  purchaseItem(): Observable<boolean> { return of(true); }
  increaseQuantity(): Observable<number> { return of(1); }
  decreaseQuantity(): Observable<number> { return of(0); }
}

// In-memory historical collection.
class InMemoryHistoricRepository extends HistoricRepository {
  records: {productid:string, userid:string, date:Date}[] = [];
  constructor(private succeed=true) { super(); }

  createHistorical(params:{productid:string, productcode:string, userid:string, date:Date}): Observable<boolean> {
    this.records.push({productid:params.productid, userid:params.userid, date:params.date});
    return of(true);
  }
  deleteHistorical(params:{productid:string, userid:string, date:Date}): Observable<boolean> {
    if (!this.succeed) return of(false);
    this.records = this.records.filter(r =>
      !(r.productid === params.productid && r.userid === params.userid && r.date.getTime() === params.date.getTime()));
    return of(true);
  }
  getRecentHistorical(): Observable<never[]> { return of([]); }
  getHistoricalSince(): Observable<never[]> { return of([]); }
}

const purchasedItem = (lastBuy:Date | undefined): ItemModel => ({
  useruid: 'user-1',
  listName: 'main',
  quantity: 1,
  order: 0,
  product: {
    uid: 'milk', code: 'LECENT01', description: 'Leche entera', photo: '',
    useruid: 'user-1', sectionName: 'Lácteos', lastBuy, favourite: false,
  },
});

function setup({listSucceeds=true, deleteSucceeds=true} = {}) {
  const listRepo = new RecordingListRepository(listSucceeds);
  const historicRepo = new InMemoryHistoricRepository(deleteSucceeds);
  const earlier = new Date('2026-12-01T09:00:00Z');
  historicRepo.records = [
    {productid:'milk', userid:'user-1', date:earlier},
    {productid:'milk', userid:'user-1', date:new Date(PURCHASE_DATE)},
    {productid:'bread', userid:'user-1', date:new Date(PURCHASE_DATE)},
  ];
  return {listRepo, historicRepo, earlier, undo:new UndoPurchaseUsecase(listRepo, historicRepo)};
}

describe('UndoPurchaseUsecase', () => {
  it('puts the product back in the list and deletes only the record of that purchase', async () => {
    const {listRepo, historicRepo, earlier, undo} = setup();

    expect(await firstValueFrom(undo.execute({item:purchasedItem(PURCHASE_DATE), listname:'main'}))).toBe(true);

    expect(listRepo.added).toEqual([{productid:'milk', userid:'user-1', listname:'main'}]);
    expect(historicRepo.records).toEqual([
      {productid:'milk', userid:'user-1', date:earlier},
      {productid:'bread', userid:'user-1', date:PURCHASE_DATE},
    ]);
  });

  it('keeps the historical record when the product cannot go back to the list', async () => {
    const {historicRepo, undo} = setup({listSucceeds:false});

    expect(await firstValueFrom(undo.execute({item:purchasedItem(PURCHASE_DATE), listname:'main'}))).toBe(false);
    expect(historicRepo.records.length).toBe(3);
  });

  it('reports a failure to delete the record', async () => {
    const {undo} = setup({deleteSucceeds:false});

    expect(await firstValueFrom(undo.execute({item:purchasedItem(PURCHASE_DATE), listname:'main'}))).toBe(false);
  });

  it('only puts the product back in the list when it has no purchase date', async () => {
    const {listRepo, historicRepo, undo} = setup();

    expect(await firstValueFrom(undo.execute({item:purchasedItem(undefined), listname:'main'}))).toBe(true);
    expect(listRepo.added.length).toBe(1);
    expect(historicRepo.records.length).toBe(3);
  });
});
