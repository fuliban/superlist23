import { Injectable } from '@angular/core';
import { Observable, Subscription, concatMap, map, of, tap } from 'rxjs';
import { UserEntity } from 'src/data/repositories/user/entities/user-entity';
import { LoginProvider } from './base/login-provider';
import { UserModel } from 'src/domain/models/user-model';
import { DataModuleService } from 'src/data/data.module.service';
import { UserRepository } from 'src/domain/repositories/user.repository';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { AppService } from 'src/domain/app.service';
import { switchMap } from 'rxjs';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ActiveList } from 'src/domain/entities/active-list';
import { ActiveSections } from 'src/domain/entities/active-sections';
import { ItemsInActiveList } from 'src/domain/entities/items-in-active-list';
import { ItemsNotInActiveList } from 'src/domain/entities/items-not-in-active-list';
import { ItemsRecentlyPurchased } from 'src/domain/entities/items-recently-purchased';

@Injectable({
  providedIn: 'root'
})

export class AuthInfrService {  
  authInfrActiveUser:Observable<UserModel>

  // Subscription to the UserLogin use case; it owns every Firestore listener of the session.
  private sessionSubscription?:Subscription

  constructor(
    private loginProvider:LoginProvider,
    private dataModule:DataModuleService,
    private userRepo:UserRepository,
    private listRepo:ListRepository,
    private appService:AppService,
    private activeUser:ActiveUser,
    private activeList:ActiveList,
    private activeSections:ActiveSections,
    private itemsInActiveList:ItemsInActiveList,
    private itemsNotInActiveList:ItemsNotInActiveList,
    private itemsRecentlyPurchased:ItemsRecentlyPurchased
  ) {
    //this.userModel=of ({id:'1',email:'3',photo:'sas',name:'dax'})

    this.authInfrActiveUser= new Observable(observer=>{
      loginProvider.onSignIn().subscribe((user)=>{
        if (user.email) {
          const usecase=dataModule.userLoginFactory(appService, userRepo,listRepo,activeUser,activeList,activeSections, itemsInActiveList,itemsNotInActiveList,itemsRecentlyPurchased)

          this.sessionSubscription?.unsubscribe();
          this.sessionSubscription=usecase.execute({uid:user.uid,email:user.email ||'',photoURL:user.photoURL || '',displayName:user.displayName || ''}).subscribe((userModel )=> {
            observer.next(userModel)
          })
        } else {
          this.endSession();
          observer.next(<UserModel>{});
        }
      })
      return {unsubscribe(){}}
    })
  }

  // Opens the provider's sign-in; the session itself starts in the onSignIn() handler above.
  signIn(): Promise<void> {
    return this.loginProvider.signIn();
  }

  // Firestore listeners must be closed before signing out; otherwise they fail with permission-denied.
  async signOut(): Promise<void> {
    this.endSession();
    await this.loginProvider.signOut();
  }

  private endSession() {
    this.sessionSubscription?.unsubscribe();
    this.sessionSubscription=undefined;

    this.dataModule.userLogoutFactory(this.activeUser,this.activeList,this.activeSections,this.itemsInActiveList,this.itemsNotInActiveList,this.itemsRecentlyPurchased).execute();
  }
}
