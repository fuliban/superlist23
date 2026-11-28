import { Injectable } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { map, Observable, take } from 'rxjs';
import { LoginProvider } from './base/login-provider';

// Lets a route open only with a signed-in user; otherwise redirects home, which shows the login.
// It waits for the auth state Firebase restores on reload, so a deep link works after F5.
@Injectable({
  providedIn: 'root'
})
export class AuthGuard {
  constructor(
    private loginProvider:LoginProvider,
    private router:Router
  ) {
  }

  canActivate(): Observable<boolean | UrlTree> {
    return this.loginProvider.onSignIn().pipe(
      take(1),
      map(user=>user.email ? true : this.router.createUrlTree(['/']))
    );
  }
}
