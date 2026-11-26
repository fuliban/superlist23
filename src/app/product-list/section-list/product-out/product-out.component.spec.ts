import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangefavouritePipe } from 'src/app/pipes/changefavourite.pipe';
import { TEST_ITEM, TEST_PROVIDERS } from 'src/testing/test-providers';

import { ProductOutComponent } from './product-out.component';

describe('ProductOutComponent', () => {
  let component: ProductOutComponent;
  let fixture: ComponentFixture<ProductOutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductOutComponent, ChangefavouritePipe ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductOutComponent);
    component = fixture.componentInstance;
    component.item = TEST_ITEM;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
