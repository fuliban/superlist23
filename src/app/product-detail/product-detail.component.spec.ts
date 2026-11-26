import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ChangefavouritePipe } from 'src/app/pipes/changefavourite.pipe';
import { installMaterializeStub, TEST_PROVIDERS } from 'src/testing/test-providers';

import { ProductDetailComponent } from './product-detail.component';

describe('ProductDetailComponent', () => {
  let component: ProductDetailComponent;
  let fixture: ComponentFixture<ProductDetailComponent>;

  beforeEach(async () => {
    installMaterializeStub();
    await TestBed.configureTestingModule({
      declarations: [ ProductDetailComponent, ChangefavouritePipe ],
      imports: [ FormsModule ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
