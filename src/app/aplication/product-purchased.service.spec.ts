import { TestBed } from '@angular/core/testing';
import { TEST_PROVIDERS } from 'src/testing/test-providers';

import { ProductPurchasedService } from './product-purchased.service';

describe('ProductPurchasedService', () => {
  let service: ProductPurchasedService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: TEST_PROVIDERS });
    service = TestBed.inject(ProductPurchasedService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
