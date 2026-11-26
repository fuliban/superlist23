import { TestBed } from '@angular/core/testing';
import { TEST_PROVIDERS } from 'src/testing/test-providers';

import { AuthInfrService } from './auth-infr.service';

describe('AuthInfrService', () => {
  let service: AuthInfrService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: TEST_PROVIDERS });
    service = TestBed.inject(AuthInfrService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
