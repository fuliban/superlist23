import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';

import { AppService } from 'src/domain/app.service';
import { UserModel } from 'src/domain/models/user-model';


import { AuthInfrService } from 'src/infrastructure/auth-infr.service';


@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AppComponent {
  title = "Superlist '26";
  
  activeUser:UserModel=<UserModel>{}

  constructor(        
		
		private router:Router,		    
    public appService:AppService,
    public authInfrService:AuthInfrService
    ) { 		
      this.authInfrService.authInfrActiveUser.subscribe(user=>
        this.activeUser=user
      )
		    
	}

  // The menu icon toggles between Settings and home. Decided from the URL, so it stays right
  // after leaving Settings with its Home button or the browser's back button.
  onViewSettings() {
    this.router.navigate([this.router.url.startsWith('/settings') ? '/' : '/settings']);
  }
}
