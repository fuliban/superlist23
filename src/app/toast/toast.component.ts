import { Component, ChangeDetectionStrategy } from '@angular/core';

import { ToastService } from './toast.service';

// Renders the toasts of ToastService; placed once in AppComponent.
@Component({
    selector: 'app-toasts',
    templateUrl: './toast.component.html',
    styleUrls: ['./toast.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ToastComponent {
  constructor(public toastService: ToastService) {
  }
}
