import { Injectable } from "@angular/core";
import { FirebaseApp, initializeApp } from "firebase/app";
import { Firestore, collection, doc, getFirestore, setDoc } from "firebase/firestore";
import { Observable } from "rxjs";
import { HistoricRepository } from "src/domain/repositories/historic.repository";
import { HistoricRepoMapper } from "./mapper/historic-repo-mapper";
import { environment } from "src/environments/environment";
import { HistoricEntity } from "./entities/historic-entity";



@Injectable({
    providedIn: 'root'
})

export class FirebaseHistoricRepo implements HistoricRepository {
    firebaseApp: FirebaseApp
    db:Firestore

    mapper:HistoricRepoMapper

    constructor (
        mapper:HistoricRepoMapper   
    ) {           
        this.firebaseApp = initializeApp (environment.firebaseConfig);    
        this.db = getFirestore(this.firebaseApp);                 

        this.mapper=mapper;
    }

    createHistorical(params: { productid: string,productcode:string, userid: string, date: Date, }): Observable<boolean> {
        return new Observable(observer=> {
            
            const historic:HistoricEntity={productId:params.productid,productCode:params.productcode,userid:params.userid,date:params.date};
            const fbCollection = doc(collection(this.db, `users/${params.userid}/historical`));
  
            setDoc(fbCollection,historic).then (()=>{
                observer.next(true)
            })
        })
    }
}
