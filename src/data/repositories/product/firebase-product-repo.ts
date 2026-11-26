import { FirebaseApp, initializeApp } from "firebase/app";
import { Firestore, doc, getDoc, getFirestore, updateDoc } from "firebase/firestore";
import { Observable } from "rxjs";
import { ProductRepository } from "src/domain/repositories/product.repository";
import { environment } from "src/environments/environment";
import { ProductRepoMapper } from "./mapper/product-repo-mapper";
import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})

export class FirebaseProductRepo implements ProductRepository {
    firebaseApp:FirebaseApp
    db:Firestore

    mapper:ProductRepoMapper;

    constructor (
        mapper:ProductRepoMapper
    ) {   
        this.mapper=mapper;

        this.firebaseApp = initializeApp (environment.firebaseConfig);    
        this.db = getFirestore(this.firebaseApp);                 
    }

    markAsFavourite(params: { productid: string,userid: string, favourite: boolean; }): Observable<boolean> {
        return new Observable(observer=>{
            const product=doc(this.db, `users/${params.userid}/products/${params.productid}`);
            
            getDoc(product).then(docSnap=> {
                if (docSnap.exists()) {
                                        
                    updateDoc(product, {favourite:params.favourite}).then(()=>{                                                
                        observer.next(params.favourite);
                    })        
                } else {
                    observer.next(false)
                }    
            }
            )

            return {unsubscribe(){}}
        }) 
    }
}
