import { firstValueFrom, Observable, of } from 'rxjs';
import { ActiveUser } from '../entities/active-user';
import { ActiveSections } from '../entities/active-sections';
import { ListRepository } from '../repositories/list.repository';
import { SectionModel } from '../models/section-model';
import { UserModel } from '../models/user-model';
import { ItemModel } from '../models/item-model';
import { normalizeSectionName } from '../models/section-name';
import { CreateSectionUsecase } from './create-section.usecase';
import { RenameSectionUsecase } from './rename-section.usecase';

class RecordingListRepository extends ListRepository {
  created: SectionModel[] = [];
  renamed: {oldName:string, newName:string}[] = [];
  constructor(private succeed=true) { super(); }

  createSection(params:{useruid:string, section:SectionModel}): Observable<boolean> {
    this.created.push(params.section);
    return of(this.succeed);
  }
  renameSection(params:{useruid:string, oldName:string, newName:string}): Observable<boolean> {
    this.renamed.push({oldName:params.oldName, newName:params.newName});
    return of(this.succeed);
  }

  getSections(): Observable<SectionModel[]> { return of([]); }
  saveSectionsOrder(): Observable<boolean> { return of(true); }
  getItemsInList(): Observable<ItemModel[]> { return of([]); }
  getItemsNotInList(): Observable<ItemModel[]> { return of([]); }
  getItemsRecentlyPurchased(): Observable<ItemModel[]> { return of([]); }
  addItemToList(): Observable<boolean> { return of(true); }
  removeItemFromList(): Observable<boolean> { return of(true); }
  purchaseItem(): Observable<boolean> { return of(true); }
  increaseQuantity(): Observable<number> { return of(1); }
  decreaseQuantity(): Observable<number> { return of(0); }
}

function setup(existing:{name:string, order:number}[], succeed=true) {
  const repo=new RecordingListRepository(succeed);
  const activeUser=new ActiveUser();
  activeUser.setUser(<UserModel>{id:'user-1'});
  const activeSections=new ActiveSections();
  activeSections.setSections(existing.map(s=>(<SectionModel>{...s, useruid:'user-1', listName:''})));
  return {
    repo,
    create:new CreateSectionUsecase(repo, activeUser, activeSections),
    rename:new RenameSectionUsecase(repo, activeUser, activeSections),
  };
}

describe('normalizeSectionName', () => {
  it('upper-cases, removes accents and anything but letters and spaces, max 20 chars', () => {
    expect(normalizeSectionName('Lácteos y huevos')).toBe('LACTEOS Y HUEVOS');
    expect(normalizeSectionName('Panadería')).toBe('PANADERIA');
    expect(normalizeSectionName('Bebidas 2!')).toBe('BEBIDAS ');
    expect(normalizeSectionName('Una sección con un nombre muy largo')).toBe('UNA SECCION CON UN N');
  });
});

describe('CreateSectionUsecase', () => {
  it('creates the normalized section after the last one', async () => {
    const {repo, create}=setup([{name:'FRUTA', order:10}, {name:'CARNE', order:30}]);
    expect(await firstValueFrom(create.execute({name:'Panadería'}))).toBe('saved');
    expect(repo.created[0].name).toBe('PANADERIA');
    expect(repo.created[0].order).toBe(40);
  });

  it('rejects an empty name and an existing one without writing', async () => {
    const {repo, create}=setup([{name:'FRUTA', order:10}]);
    expect(await firstValueFrom(create.execute({name:'  123 '}))).toBe('empty');
    expect(await firstValueFrom(create.execute({name:'fruta'}))).toBe('exists');
    expect(repo.created.length).toBe(0);
  });

  it('reports a failed write', async () => {
    const {create}=setup([], false);
    expect(await firstValueFrom(create.execute({name:'Fruta'}))).toBe('error');
  });
});

describe('RenameSectionUsecase', () => {
  it('renames to the normalized name', async () => {
    const {repo, rename}=setup([{name:'FRUTA', order:10}]);
    expect(await firstValueFrom(rename.execute({oldName:'FRUTA', newName:'Frutería'}))).toBe('saved');
    expect(repo.renamed).toEqual([{oldName:'FRUTA', newName:'FRUTERIA'}]);
  });

  it('does nothing when the name is unchanged, empty or taken', async () => {
    const {repo, rename}=setup([{name:'FRUTA', order:10}, {name:'CARNE', order:20}]);
    expect(await firstValueFrom(rename.execute({oldName:'FRUTA', newName:'fruta'}))).toBe('unchanged');
    expect(await firstValueFrom(rename.execute({oldName:'FRUTA', newName:''}))).toBe('empty');
    expect(await firstValueFrom(rename.execute({oldName:'FRUTA', newName:'Carne'}))).toBe('exists');
    expect(repo.renamed.length).toBe(0);
  });
});
