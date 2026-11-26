import { TestBed } from '@angular/core/testing';

import { GoogleAuthInfrService } from './google-auth-infr.service';

describe('GoogleAuthInfrService', () => {
  let service: GoogleAuthInfrService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GoogleAuthInfrService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
