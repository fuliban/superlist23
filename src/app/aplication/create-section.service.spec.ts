import { TestBed } from '@angular/core/testing';
import { TEST_PROVIDERS } from 'src/testing/test-providers';

import { CreateSectionService } from './create-section.service';

describe('CreateSectionService', () => {
  let service: CreateSectionService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: TEST_PROVIDERS });
    service = TestBed.inject(CreateSectionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
