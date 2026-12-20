import { BehaviorSubject, Observable, of } from 'rxjs';
import { HistoricRepository } from '../repositories/historic.repository';
import { HistoricModel } from '../models/historic-model';
import { ItemModel } from '../models/item-model';
import { PurchaseHistoryEntry } from '../models/purchase-history-entry';
import { UserModel } from '../models/user-model';
import { ActiveUser } from '../entities/active-user';
import { ItemsInActiveList } from '../entities/items-in-active-list';
import { ItemsNotInActiveList } from '../entities/items-not-in-active-list';
import { GetPurchaseHistoryUsecase } from './get-purchase-history.usecase';

// The history as Firestore would serve it: a stream that can change.
class StreamingHistoricRepository extends HistoricRepository {
  records = new BehaviorSubject<HistoricModel[]>([]);
  requests: {userid:string, limit:number}[] = [];

  getRecentHistorical(params:{userid:string, limit:number}): Observable<HistoricModel[]> {
    this.requests.push(params);
    return this.records;
  }
  getHistoricalSince(): Observable<HistoricModel[]> { return of([]); }
  createHistorical(): Observable<boolean> { return of(true); }
  deleteHistorical(): Observable<boolean> { return of(true); }
}

const record = (productid:string, productcode:string, date:string): HistoricModel =>
  ({productid, productcode, userid:'user-1', date:new Date(date)});

const item = (uid:string, description:string, code=''): ItemModel => ({
  useruid:'user-1', listName:'main', quantity:1, order:0,
  product:{uid, code, description, photo:'', useruid:'user-1', sectionName:'', lastBuy:undefined, favourite:false},
});

// Records written by the old app version (HistoricalService) have no productId.
const oldRecord = (productcode:string, date:string) =>
  <HistoricModel>{productid:undefined as unknown as string, productcode, userid:'user-1', date:new Date(date)};

function setup({userLoaded=true} = {}) {
  const repo = new StreamingHistoricRepository();
  const activeUser = new ActiveUser();
  if (userLoaded) activeUser.setUser(<UserModel>{id:'user-1'});
  const itemsInList = new ItemsInActiveList();
  const itemsNotInList = new ItemsNotInActiveList();
  const usecase = new GetPurchaseHistoryUsecase(repo, activeUser, itemsInList, itemsNotInList);
  const emitted: PurchaseHistoryEntry[][] = [];
  const last = () => emitted[emitted.length-1];
  return {repo, activeUser, itemsInList, itemsNotInList, usecase, emitted, last};
}

describe('GetPurchaseHistoryUsecase', () => {
  it('names each purchase after its product, whether it is in the list or not', () => {
    const {repo, itemsInList, itemsNotInList, usecase, emitted, last} = setup();
    itemsInList.setItemsInActiveList([item('milk', 'Leche entera')]);
    itemsNotInList.setItemsNotInActiveList([item('bread', 'Pan')]);
    repo.records.next([record('bread', 'PAN01', '2026-12-19T10:00:00Z'), record('milk', 'LECENT01', '2026-12-18T09:00:00Z')]);

    usecase.execute({limit:100}).subscribe(entries => emitted.push(entries));

    expect(repo.requests).toEqual([{userid:'user-1', limit:100}]);
    expect(last()).toEqual([
      {productid:'bread', productcode:'PAN01', description:'Pan', photo:'', date:new Date('2026-12-19T10:00:00Z')},
      {productid:'milk', productcode:'LECENT01', description:'Leche entera', photo:'', date:new Date('2026-12-18T09:00:00Z')},
    ]);
  });

  it('names the records of the old app version, which have no productId, by the product code', () => {
    const {repo, itemsNotInList, usecase, emitted, last} = setup();
    itemsNotInList.setItemsNotInActiveList([item('banana', 'Plátanos', 'PLATAN01')]);
    repo.records.next([
      record('banana', 'PLATAN01', '2026-12-19T10:00:00Z'),
      oldRecord('PLATAN01', '2025-03-01T10:00:00Z'),
    ]);

    usecase.execute({limit:100}).subscribe(entries => emitted.push(entries));

    expect(last().map(e => e.description)).toEqual(['Plátanos', 'Plátanos']);
  });

  it('carries the photo of the product, also for the old records matched by code', () => {
    const {repo, itemsNotInList, usecase, emitted, last} = setup();
    const banana = item('banana', 'Plátanos', 'PLATAN01');
    banana.product.photo = 'data:image/jpeg;base64,AAAA';
    itemsNotInList.setItemsNotInActiveList([banana]);
    repo.records.next([
      record('banana', 'PLATAN01', '2026-12-19T10:00:00Z'),
      oldRecord('PLATAN01', '2025-03-01T10:00:00Z'),
      record('gone', 'BORRA01', '2025-02-01T10:00:00Z'),
    ]);

    usecase.execute({limit:100}).subscribe(entries => emitted.push(entries));

    expect(last().map(e => e.photo)).toEqual(['data:image/jpeg;base64,AAAA', 'data:image/jpeg;base64,AAAA', '']);
  });

  it('shows the product code when the product no longer exists', () => {
    const {repo, usecase, emitted, last} = setup();
    repo.records.next([record('gone', 'BORRA01', '2026-12-19T10:00:00Z')]);

    usecase.execute({limit:100}).subscribe(entries => emitted.push(entries));

    expect(last().map(e => e.description)).toEqual(['BORRA01']);
  });

  it('updates the names when the products finish loading and when the history changes', () => {
    const {repo, itemsNotInList, usecase, emitted, last} = setup();
    repo.records.next([record('milk', 'LECENT01', '2026-12-18T09:00:00Z')]);
    usecase.execute({limit:100}).subscribe(entries => emitted.push(entries));
    expect(last().map(e => e.description)).toEqual(['LECENT01']);

    itemsNotInList.setItemsNotInActiveList([item('milk', 'Leche entera')]);
    expect(last().map(e => e.description)).toEqual(['Leche entera']);

    repo.records.next([]);
    expect(last()).toEqual([]);
  });

  it('waits for the user to be loaded before reading the history', () => {
    const {repo, activeUser, usecase, emitted} = setup({userLoaded:false});

    usecase.execute({limit:100}).subscribe(entries => emitted.push(entries));
    expect(repo.requests).toEqual([]);
    expect(emitted).toEqual([]);

    activeUser.setUser(<UserModel>{id:'user-1'});
    expect(repo.requests).toEqual([{userid:'user-1', limit:100}]);
    expect(emitted.length).toBe(1);
  });

  it('closes the history stream when unsubscribed', () => {
    const {repo, usecase} = setup();

    usecase.execute({limit:100}).subscribe().unsubscribe();

    expect(repo.records.observed).toBe(false);
  });
});
