import { TestBed } from '@angular/core/testing';

import { DataModuleService } from './data.module.service';

describe('DataModuleService', () => {
  let service: DataModuleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DataModuleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
