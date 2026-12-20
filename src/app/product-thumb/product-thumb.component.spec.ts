import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';

import { ProductThumbComponent } from './product-thumb.component';

describe('ProductThumbComponent', () => {
  let fixture: ComponentFixture<ProductThumbComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductThumbComponent],
      imports: [CommonModule],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductThumbComponent);
  });

  it('shows the photo when the product has one', () => {
    fixture.componentRef.setInput('photo', 'data:image/jpeg;base64,AAAA');
    fixture.componentRef.setInput('code', 'LECENT01');
    fixture.detectChanges();

    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.getAttribute('src')).toBe('data:image/jpeg;base64,AAAA');
    expect(fixture.nativeElement.querySelector('.initials')).toBeNull();
  });

  it('shows the first two letters of the code when there is no photo', () => {
    fixture.componentRef.setInput('code', 'LECENT01');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.querySelector('.initials').textContent.trim()).toBe('LE');
  });
});
