import { Observable } from "rxjs";
import { ProductModel } from "../../domain/models/product-model";
import { ProductRepository } from "../../domain/repositories/product.repository";
import { Firestore, collection, doc, getDoc, getFirestore, onSnapshot, query, where } from "firebase/firestore";
import { FirebaseApp, initializeApp } from "firebase/app";
import { environment } from "src/environments/environment";
import { ProductRepoMapper } from "../mapper/product-repo.mapper";
import { FirebaseProductMapper } from "../mapper/firebase-product.mapper";
import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})

export class FirebaseProductRepository implements ProductRepository {
    firebaseApp:FirebaseApp
    db:Firestore

    constructor (
        private mapper:ProductRepoMapper,
        private fbmapper:FirebaseProductMapper
    ) {          
        this.firebaseApp = initializeApp (environment.firebaseConfig);    
        this.db = getFirestore(this.firebaseApp);                 
    }
    
    getProductByCode(params: { productCode: string; userid: string; }): Observable<ProductModel> {
        return new Observable(observer=>{
            console.log('getProductByCode',params.userid,params.productCode);
            
            const q = query(collection(this.db, `users/${params.userid}/products`), where("code", "==", params.productCode));
            onSnapshot(q, (querySnapshot) => {       
                querySnapshot.forEach((doc) => {                       
                    this.getProduct({productid:doc.id,userid:params.userid}).subscribe(product=> {
                        console.log('getProductByCode',product);

                        if (product) observer.next(product);
                    }
                    )                    
                });          
            });

        })
    }

    getProduct(params: { productid: string;userid:string }): Observable<ProductModel | undefined> {
        return new Observable<ProductModel | undefined>(observer=>{
            const document=doc(this.db, `users/${params.userid}/products/${params.productid}`).withConverter(this.fbmapper.firebaseProductConverter);
            
            getDoc(document).then(docSnap=> {                
                if (docSnap.exists()) {
                    const product=docSnap.data()
                    product.userid=params.userid;
                    const productModel=this.mapper.mapFrom(product)

                    console.log("Document data:", product);
                    console.log("Document data mapped:", productModel);

                    observer.next(productModel )                    
                    
                } else {
                    observer.next(undefined)
                }    
            }
            )            
        })
    }
}
