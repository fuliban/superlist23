import { TestBed } from '@angular/core/testing';

import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a toast and hides it after a few seconds', () => {
    service.show('Producto añadido');
    expect(service.toasts.map(t => t.text)).toEqual(['Producto añadido']);

    vi.advanceTimersByTime(ToastService.DURATION_MS - 1);
    expect(service.toasts.length).toBe(1);
    vi.advanceTimersByTime(1);
    expect(service.toasts.length).toBe(0);
  });

  it('stacks several toasts and dismisses one on demand', () => {
    service.show('uno');
    service.show('dos');
    service.dismiss(service.toasts[0].id);
    expect(service.toasts.map(t => t.text)).toEqual(['dos']);
  });
});
