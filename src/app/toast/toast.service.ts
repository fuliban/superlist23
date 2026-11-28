import { Injectable } from '@angular/core';

export interface Toast {
  id: number;
  text: string;
}

// Short notifications shown by ToastComponent (replaces Materialize's M.toast).
@Injectable({
  providedIn: 'root'
})
export class ToastService {
  static readonly DURATION_MS = 4000;

  toasts: Toast[] = [];
  private nextId = 0;

  show(text: string): void {
    const toast = { id: this.nextId++, text };
    this.toasts = [...this.toasts, toast];
    setTimeout(() => this.dismiss(toast.id), ToastService.DURATION_MS);
  }

  dismiss(id: number): void {
    this.toasts = this.toasts.filter(toast => toast.id !== id);
  }
}
