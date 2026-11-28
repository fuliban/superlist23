import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ChangefavouritePipe } from 'src/app/pipes/changefavourite.pipe';
import { TEST_PROVIDERS } from 'src/testing/test-providers';

import { ProductDetailComponent } from './product-detail.component';

describe('ProductDetailComponent', () => {
  let component: ProductDetailComponent;
  let fixture: ComponentFixture<ProductDetailComponent>;
  const menuItems = () => Array.from(fixture.nativeElement.querySelectorAll('.sectionMenu li')) as HTMLElement[];

  beforeEach(async () => {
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

  it('picks a section from the "+" menu and closes it', () => {
    component.sections = ['FRUTA', 'LACTEOS'];
    component.toggleSectionMenu();
    fixture.detectChanges();
    expect(menuItems().map(li => li.textContent?.trim())).toEqual(['FRUTA', 'LACTEOS']);

    menuItems()[1].click();
    fixture.detectChanges();
    expect(component.productInEdition.sectionName).toBe('LACTEOS');
    expect(menuItems().length).toBe(0);
  });

  it('closes the menu on a click outside it', () => {
    component.sections = ['FRUTA'];
    component.toggleSectionMenu();
    fixture.detectChanges();

    document.body.click();
    fixture.detectChanges();
    expect(component.sectionMenuOpen).toBe(false);
  });
});
