import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

import { TranslateService } from '../services/translate.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Component({
    selector: 'app-settings',
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.css'],
    standalone: false
})
export class SettingsComponent {
  constructor(
    private router: Router,
    public auth:AuthService,
    public translateService: TranslateService,
    public presenter: AngularPresenter
  ) { }


	onCreateSection() {
    this.router.navigate(['/createSection']);
  }
  
	onChangeLanguage() {
		this.presenter.alternateLanguage()
  }

  onAdminSections() {
    this.router.navigate(['/adminSections']);
  }
  
  onGoHome() {
    this.router.navigate(['/']);
  }

	language():string {
		return this.presenter.getLanguage(); 
	}  
}
