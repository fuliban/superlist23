import { UsecaseFactory } from './usecase-factory';

describe('UsecaseFactory', () => {
  it('should create an instance', () => {
    expect(new UsecaseFactory()).toBeTruthy();
  });
});
