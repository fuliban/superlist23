import { from, map, Observable, of, catchError } from "rxjs";
import { ProductModel } from "../../domain/models/product-model";
import { ProductRepository } from "../../domain/repositories/product.repository";
import { Firestore, addDoc, collection, doc, getDoc, getDocs, getFirestore, limit, query, updateDoc, where, QueryDocumentSnapshot, DocumentSnapshot } from "firebase/firestore";
import { FirebaseApp, initializeApp } from "firebase/app";
import { environment } from "src/environments/environment";
import { ProductRepoMapper } from "../mapper/product-repo.mapper";
import { FirebaseProductMapper } from "../mapper/firebase-product.mapper";
import { Injectable } from "@angular/core";
import { ProductEntity } from "../entities/product-entity";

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

    private products(userid:string) {
        return collection(this.db, `users/${userid}/products`).withConverter(this.fbmapper.firebaseProductConverter);
    }

    private toModel(snapshot:QueryDocumentSnapshot<ProductEntity> | DocumentSnapshot<ProductEntity>, userid:string): ProductModel | undefined {
        const entity=snapshot.data();
        if (!entity) return undefined;
        return this.mapper.mapFrom({...entity, id:snapshot.id, userid});
    }

    getProductByCode(params: { productCode: string; userid: string; }): Observable<ProductModel | undefined> {
        const q = query(this.products(params.userid), where("code", "==", params.productCode), limit(1));
        return from(getDocs(q)).pipe(
            map(snapshot=>snapshot.empty ? undefined : this.toModel(snapshot.docs[0], params.userid))
        );
    }

    getProduct(params: { productid: string;userid:string }): Observable<ProductModel | undefined> {
        return from(getDoc(doc(this.products(params.userid), params.productid))).pipe(
            map(snapshot=>this.toModel(snapshot, params.userid))
        );
    }

    createProduct(params: { product: ProductModel; userid: string; }): Observable<boolean> {
        const entity=this.mapper.mapTo(params.product);
        // Same shape the previous version created: outside the list, never purchased.
        const data={
            code:entity.code,
            desc:entity.desc,
            section:entity.section || '',
            favourite:entity.favourite || false,
            urlImg:entity.urlImg || '',
            status:'',
            quantity:0,
            lastBuy:null
        };
        return from(addDoc(collection(this.db, `users/${params.userid}/products`), data)).pipe(
            map(()=>true),
            catchError(()=>of(false))
        );
    }

    updateProduct(params: { product: ProductModel; userid: string; }): Observable<boolean> {
        const entity=this.mapper.mapTo(params.product);
        // Only the editable fields, so status, quantity and lastBuy are kept.
        const data={
            code:entity.code,
            desc:entity.desc,
            section:entity.section || '',
            favourite:entity.favourite || false,
            urlImg:entity.urlImg || ''
        };
        return from(updateDoc(doc(this.db, `users/${params.userid}/products/${params.product.uid}`), data)).pipe(
            map(()=>true),
            catchError(()=>of(false))
        );
    }
}
