import { TestBed } from '@angular/core/testing';
import { TEST_PROVIDERS } from 'src/testing/test-providers';

import { AddProductToBuyListService } from './add-product-to-buy-list.service';

describe('AddProductToBuyListService', () => {
  let service: AddProductToBuyListService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: TEST_PROVIDERS });
    service = TestBed.inject(AddProductToBuyListService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
