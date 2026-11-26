import { TestBed } from '@angular/core/testing';
import { TEST_PROVIDERS } from 'src/testing/test-providers';

import { RenameSectionService } from './rename-section.service';

describe('RenameSectionService', () => {
  let service: RenameSectionService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: TEST_PROVIDERS });
    service = TestBed.inject(RenameSectionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
