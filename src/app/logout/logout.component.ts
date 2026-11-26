import { Component } from '@angular/core';
import { User } from '../models/user.model';
import { AuthService } from '../services/auth.service';
import { TranslateService } from '../services/translate.service';
import { UserModel } from 'src/domain/models/user-model';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Component({
  selector: 'app-logout',
  templateUrl: './logout.component.html',
  styleUrls: ['./logout.component.css']
})
export class LogoutComponent {
  public user:UserModel=<UserModel>{};

  constructor(
    public authService:AuthService,
    public presenter: AngularPresenter
  ) {
      
  }

   ngOnInit(): void {
    this.authService.userModel.subscribe((user)=>{      
      this.user=user
    })
   }
}
