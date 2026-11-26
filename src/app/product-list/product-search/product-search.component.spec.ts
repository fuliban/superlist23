import { ComponentFixture, TestBed } from '@angular/core/testing';
import { installMaterializeStub, TEST_PROVIDERS } from 'src/testing/test-providers';

import { ProductSearchComponent } from './product-search.component';

describe('ProductSearchComponent', () => {
  let component: ProductSearchComponent;
  let fixture: ComponentFixture<ProductSearchComponent>;

  beforeEach(async () => {
    installMaterializeStub();
    await TestBed.configureTestingModule({
      declarations: [ ProductSearchComponent ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
