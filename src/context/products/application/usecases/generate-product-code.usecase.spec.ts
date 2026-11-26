import { firstValueFrom, Observable, of } from 'rxjs';
import { ActiveUser } from 'src/domain/entities/active-user';
import { UserModel } from 'src/domain/models/user-model';
import { ProductModel } from '../../domain/models/product-model';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { GenerateProductCodeUsecase } from './generate-product-code.usecase';

class InMemoryProductRepository extends ProductRepository {
  constructor(private codes:string[]) { super(); }
  getProduct(): Observable<ProductModel | undefined> { return of(undefined); }
  getProductByCode(params:{productCode:string}): Observable<ProductModel | undefined> {
    return of(this.codes.includes(params.productCode) ? <ProductModel>{code:params.productCode} : undefined);
  }
  createProduct(): Observable<boolean> { return of(true); }
  updateProduct(): Observable<boolean> { return of(true); }
}

function usecaseWith(existingCodes:string[]) {
  const activeUser=new ActiveUser();
  activeUser.setUser(<UserModel>{id:'user-1'});
  return new GenerateProductCodeUsecase(new InMemoryProductRepository(existingCodes), activeUser);
}

describe('GenerateProductCodeUsecase', () => {
  it('builds the base code from the first two words', () => {
    expect(GenerateProductCodeUsecase.baseCode('Leche entera')).toBe('LECENT');
    expect(GenerateProductCodeUsecase.baseCode('  pan  ')).toBe('PAN');
    expect(GenerateProductCodeUsecase.baseCode('Mantequilla')).toBe('MANTEQ');
  });

  it('starts numbering at 01', async () => {
    expect(await firstValueFrom(usecaseWith([]).execute({description:'Leche entera'}))).toBe('LECENT01');
  });

  it('skips codes already in use', async () => {
    const code=await firstValueFrom(usecaseWith(['LECENT01','LECENT02']).execute({description:'Leche entera'}));
    expect(code).toBe('LECENT03');
  });

  it('returns an empty code for an empty description', async () => {
    expect(await firstValueFrom(usecaseWith([]).execute({description:'   '}))).toBe('');
  });
});
