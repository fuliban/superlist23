import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Component({
    selector: 'app-settings',
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SettingsComponent {
  constructor(
    private router: Router,
    public presenter: AngularPresenter
  ) { }

  onChangeLanguage() {
    this.presenter.alternateLanguage();
  }

  onAdminSections() {
    this.router.navigate(['/adminSections']);
  }

  onPurchaseHistory() {
    this.router.navigate(['/history']);
  }

  onFrequentProducts() {
    this.router.navigate(['/frequent']);
  }

  onGoHome() {
    this.router.navigate(['/']);
  }

  // Shown on the language button: "ES" or "EN".
  language():string {
    return this.presenter.getLanguage();
  }
}
