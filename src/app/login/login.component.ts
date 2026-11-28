import { Component, ChangeDetectionStrategy } from '@angular/core';

import { AuthInfrService } from 'src/infrastructure/auth-infr.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

declare var M: any;

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LoginComponent {
  constructor(
    private authInfrService:AuthInfrService,
    public presenter:AngularPresenter
  ) { }

  async signIn() {
    try {
      await this.authInfrService.signIn();
    } catch {
      M.toast({html: `${this.presenter.translator.getERROR()}`});
    }
  }
}
