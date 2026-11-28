import { ToastService } from 'src/app/toast/toast.service';
import { Component, ChangeDetectionStrategy } from '@angular/core';

import { AuthInfrService } from 'src/infrastructure/auth-infr.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';


@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LoginComponent {
  constructor(private toast:ToastService, 
    private authInfrService:AuthInfrService,
    public presenter:AngularPresenter
  ) { }

  async signIn() {
    try {
      await this.authInfrService.signIn();
    } catch {
      this.toast.show(this.presenter.translator.getERROR());
    }
  }
}
