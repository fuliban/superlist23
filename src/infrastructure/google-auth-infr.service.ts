import { Injectable } from '@angular/core';
import { AuthInfrService } from './auth-infr.service';
import { Observable } from 'rxjs';
import { UserEntity } from 'src/data/repositories/user/entities/user-entity';
import { User, getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import { environment } from 'src/environments/environment';
import { collectionGroup, getFirestore } from 'firebase/firestore';
import { LoginProvider } from './base/login-provider';

@Injectable({
  providedIn: 'root'
})


export class GoogleAuthInfrService implements LoginProvider {
  firebaseApp = initializeApp (environment.firebaseConfig);
  auth = getAuth(this.firebaseApp);
  db = getFirestore(this.firebaseApp);

  onSignIn(): Observable<UserEntity> {
    
    return new Observable<UserEntity>((observer)=>{               
      onAuthStateChanged(this.auth, (user) => {      
        if (user) {      
          
          observer.next(<UserEntity>{uid:user.uid,email:user.email ||'',photoURL:user.photoURL || '',displayName:user.displayName || ''})
          
        } else {
          
          observer.next(<UserEntity>{});
        }
      });
      
      return {unsubscribe(){}}
    })



  }

  signOut(): Promise<void> {
    return signOut(this.auth);
  }
}
