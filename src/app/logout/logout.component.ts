import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthInfrService } from 'src/infrastructure/auth-infr.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Component({
    selector: 'app-logout',
    templateUrl: './logout.component.html',
    styleUrls: ['./logout.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LogoutComponent {

  constructor(
    private authInfrService:AuthInfrService,
    private router:Router,
    public presenter: AngularPresenter
  ) {
  }

  async signOut() {
    await this.authInfrService.signOut();
    this.presenter.setListMode();
    this.router.navigate(['/']);
  }
}
