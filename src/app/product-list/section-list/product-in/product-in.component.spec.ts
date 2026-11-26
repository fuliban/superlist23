import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuantityPipe } from 'src/app/pipes/quantity.pipe';
import { ChangefavouritePipe } from 'src/app/pipes/changefavourite.pipe';
import { TEST_ITEM, TEST_PROVIDERS } from 'src/testing/test-providers';

import { ProductInComponent } from './product-in.component';

describe('ProductInComponent', () => {
  let component: ProductInComponent;
  let fixture: ComponentFixture<ProductInComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductInComponent, ChangefavouritePipe, QuantityPipe ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductInComponent);
    component = fixture.componentInstance;
    component.item = TEST_ITEM;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
