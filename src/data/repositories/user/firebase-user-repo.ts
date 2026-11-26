import { Injectable } from "@angular/core";
import { FirebaseApp, initializeApp } from "firebase/app";
import { doc, Firestore, getFirestore, setDoc } from "firebase/firestore";
import { Observable } from "rxjs";
import { UserModel } from "src/domain/models/user-model";
import { UserRepository } from "src/domain/repositories/user.repository";
import { UserRepoMapper } from "./mapper/user-repo-mapper";

import { environment } from 'src/environments/environment';
import { UserEntity } from "./entities/user-entity";


@Injectable({
  providedIn: 'root'
})

export class FirebaseUserRepo implements UserRepository {
    firebaseApp:FirebaseApp
    db:Firestore

    mapper:UserRepoMapper;

    constructor (
        mapper:UserRepoMapper
    ) {   
        this.mapper=mapper;

        this.firebaseApp = initializeApp (environment.firebaseConfig);    
        this.db = getFirestore(this.firebaseApp);                 
    }

    createUser(params: { uid: string; email: string; photoURL: string; displayName: string; }): Observable<UserModel> {
        //todo

        return new Observable((observer)=> {            
            const data=<UserEntity>params;            
    
            const userRef=doc(this.db,`users/${params.uid}`,'');     
            setDoc(userRef,data,{merge:true}).then( (res)=>
            {                                
                observer.next(this.mapper.mapFrom(data));
            }
            )
            return {unsubscribe(){}}
        }
        )
        
/*
        return from(setDoc(userRef,data,{merge:true})).pipe(
            tap((res)=>console.log('setdoc:'+data.email)),
            map((res)=> this.mapper.mapFrom(data)),
            tap((res)=>console.log('setdoc:'+res.email))
        );
*/
        /*
        return new Observable((observer)=> {
            const userRef=doc(this.db,`users/${params.uid}`,'');
            console.log('firebaseusererpo.doc:' + userRef.id);

            observer.next(this.mapper.mapFrom(data));

            setDoc(userRef,data,{merge:true}).then( (res)=>
                {
                    console.log('cuid'+userRef.id)
                    console.log('cuid ' + res)
                    
                }
            )
            return {unsubscribe(){}}
        })*/        
        
    }

    /*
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
    };*/
}
