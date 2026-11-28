import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FirebaseError, initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { UserEntity } from 'src/data/repositories/user/entities/user-entity';
import { environment } from 'src/environments/environment';
import { LoginProvider } from './base/login-provider';

// Errors that only mean the user closed or replaced the Google popup.
const POPUP_DISMISSED=['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

@Injectable({
  providedIn: 'root'
})
export class GoogleAuthInfrService implements LoginProvider {
  firebaseApp = initializeApp (environment.firebaseConfig);
  auth = getAuth(this.firebaseApp);

  onSignIn(): Observable<UserEntity> {
    return new Observable<UserEntity>((observer)=>{
      // Firebase calls back once the persisted session is restored, then on every change.
      return onAuthStateChanged(this.auth, (user) => {
        if (user) {
          observer.next(<UserEntity>{uid:user.uid,email:user.email ||'',photoURL:user.photoURL || '',displayName:user.displayName || ''})
        } else {
          observer.next(<UserEntity>{});
        }
      });
    })
  }

  async signIn(): Promise<void> {
    try {
      await signInWithPopup(this.auth, new GoogleAuthProvider());
    } catch (error) {
      if (error instanceof FirebaseError && POPUP_DISMISSED.includes(error.code)) return;
      throw error;
    }
  }

  signOut(): Promise<void> {
    return signOut(this.auth);
  }
}
