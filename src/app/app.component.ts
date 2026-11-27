import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { AppService } from 'src/domain/app.service';
import { UserModel } from 'src/domain/models/user-model';


import { AuthInfrService } from 'src/infrastructure/auth-infr.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';


@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    standalone: false
})
export class AppComponent {
  title = "Superlist '26";
  
  activeUser:UserModel=<UserModel>{}

  constructor(        
		
		private router:Router,		    
    public appService:AppService,
    public authInfrService:AuthInfrService,
    private presenter:AngularPresenter
    ) { 		
      this.authInfrService.authInfrActiveUser.subscribe(user=>
        this.activeUser=user
      )
		    
	}

  onViewSettings() {    
    if (this.presenter.getIsSettingsMode()) this.router.navigate(['/']); else this.router.navigate(['/settings']);
    this.presenter.alternateSettingsMode();    
	}
}
