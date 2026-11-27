import { Component } from '@angular/core';

import { AuthService } from '../services/auth.service';
import { TranslateService } from '../services/translate.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.css'],
    standalone: false
})
export class LoginComponent {
  constructor(
    public authService:AuthService,
    public presenter:AngularPresenter
  ) { }

  ngOnInit(): void {
  }
}
