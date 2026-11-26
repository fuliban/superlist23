import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TwolinesdescPipe } from 'src/app/pipes/twolinesdesc.pipe';
import { TEST_ITEM, TEST_PROVIDERS } from 'src/testing/test-providers';

import { ProductBoxComponent } from './product-box.component';

describe('ProductBoxComponent', () => {
  let component: ProductBoxComponent;
  let fixture: ComponentFixture<ProductBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductBoxComponent, TwolinesdescPipe ],
      providers: TEST_PROVIDERS
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductBoxComponent);
    component = fixture.componentInstance;
    component.item = TEST_ITEM;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
