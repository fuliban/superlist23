import { TestBed } from '@angular/core/testing';

import { AuthInfrService } from './auth-infr.service';

describe('AuthInfrService', () => {
  let service: AuthInfrService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthInfrService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
