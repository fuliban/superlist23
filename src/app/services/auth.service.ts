import { Injectable } from '@angular/core';
import { from, Observable,Observer,of } from 'rxjs';
import { User } from '../models/user.model';

import {FirebaseError, initializeApp} from 'firebase/app';
import {getFirestore,doc, DocumentData, DocumentReference} from 'firebase/firestore';

import { getAuth,signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User as FirebaseUser, NextOrObserver, NextFn } from 'firebase/auth';
import { convertToParamMap, Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { DataModuleService } from 'src/data/data.module.service';
import { UserRepository } from 'src/domain/repositories/user.repository';
import { UserEntity } from 'src/data/repositories/user/entities/user-entity';
import { Mapper } from 'src/base/utils/mapper';
import { UserRepoMapper } from 'src/data/repositories/user/mapper/user-repo-mapper';
import { UserModel } from 'src/domain/models/user-model';
import { AppService } from 'src/domain/app.service';
import { ListRepository } from 'src/domain/repositories/list.repository';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
/*
  sequenceSubscriber(observer: Observer<number>) {    
    observer.next(1);
    observer.next(2);
    observer.next(3);
    observer.complete();
  
    return {unsubscribe() {}};
  }
  
  // Create a new Observable that will deliver the above sequence
  sequence = new Observable(this.sequenceSubscriber);
*/
 
  userModel:Observable<UserModel>=of(<UserModel>{})  

  //user$: Observable<User>=of(<User>{});    
  

  firebaseApp = initializeApp (environment.firebaseConfig);
  auth = getAuth(this.firebaseApp);
  db = getFirestore(this.firebaseApp);

  provider = new GoogleAuthProvider();

  constructor(
    private router: Router,
    private dataModule:DataModuleService,
    private userRepo:UserRepository,
    private listRepo:ListRepository,
    private appService:AppService,
    private repoMapper:UserRepoMapper
  ) {    
    /*
    this.userModel=new Observable<UserModel>((observer)=>{               
      onAuthStateChanged(this.auth, (user) => {      
        if (user) {                  
          
          const usecase=dataModule.userLoginFactory(appService, userRepo,listRepo)
          usecase.execute({uid:user.uid,email:user.email ||'',photoURL:user.photoURL || '',displayName:user.displayName || ''}).subscribe((userModel )=> {            
            observer.next(userModel)
          })
          
        } else {
          observer.next(<UserModel>{});
        }
      });
      
      return {unsubscribe(){}}
    })
    */
/*
    onAuthStateChanged(this.auth, (user) => {      
      if (user) {        
        const uid = user.uid;
        this.updateUserData(user);
        console.log('onstatechangedddddd'+ user.email);
        
        this.user$=new Observable<User>((observer)=>{          
          observer.next(this.firebaseUserConverter.fromFireBase(user));
          return {unsubscribe(){}}
        })

      } else {
      }
    });   
    */
   }

   async googleSignin() {
   

    console.log('googleSignin');
      signInWithPopup(this.auth,this.provider).then((result)=>{
        const credential = GoogleAuthProvider.credentialFromResult(result);     
        if (credential) {
          const token = credential.accessToken;
          const user = result.user;  
        } 
      }).catch((error)=> {
        const errorCode = error.code;
        const errorMessage = error.message;    
        const email = error.customData.email;    
        const credential = GoogleAuthProvider.credentialFromError(error);
      });
      
    }
    
    async signOut() {
      console.log('sout');
      await this.auth.signOut();
      
      return this.router.navigate(['/']);
    }   
    
    firebaseUserConverter= {
      fromFireBase: (firebaseUser:FirebaseUser): User => {
        return <User> {
          email:firebaseUser.email,
          uid:firebaseUser.uid,
          photoURL:firebaseUser.photoURL,
          displayName:firebaseUser.displayName
        } ;
      }
    }

    firestoreConverter = {
      toFirestore: (user:User) => {
          return {
            uid: user.uid,
            email:user.email,
            photoURL: user.photoURL,
            displayName: user.displayName,
          };
      },
      fromFirestore: (snapshot:any, options:any):User => {
          const data = snapshot.data(options);
          
          return <User> {email:data.email,uid:data.uid} ;
      }
  };

    private updateUserData(user:FirebaseUser) {
      //console.log(user.uid);
      const userRef=doc(this.db,`users/${user.uid}`,'').withConverter(this.firestoreConverter);
      //console.log(userRef.id);            

      // Sets user data to firestore on login
      //const userRef: AngularFirestoreDocument<User> = this.afs.doc(`users/${user.uid}`);
      /*
      const data = { 
        uid: user.uid, 
        email: user.email, 
        displayName: user.displayName, 
        photoURL: user.photoURL
      } 
  */
      //todo return setDoc(doc(this.db, `users/${user.uid}`), data);
      //return userRef.set(data, { merge: true })
      
    }
}


