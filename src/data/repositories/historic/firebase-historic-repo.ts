import { Injectable } from "@angular/core";
import { FirebaseApp, initializeApp } from "firebase/app";
import { Firestore, Query, Timestamp, collection, doc, getDocs, getFirestore, limit, onSnapshot, orderBy, query, setDoc, where, writeBatch } from "firebase/firestore";
import { HistoricModel } from "src/domain/models/historic-model";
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

    // purchaseItem writes the same date to the product's lastBuy and to this record, so it identifies the purchase.
    deleteHistorical(params: { productid: string, userid: string, date: Date }): Observable<boolean> {
        return new Observable(observer=> {
            const q = query(collection(this.db, `users/${params.userid}/historical`),
                where('productId', '==', params.productid), where('date', '==', params.date));
            getDocs(q).then(snapshot=>{
                const batch = writeBatch(this.db);
                snapshot.docs.forEach(record=>batch.delete(record.ref));
                return batch.commit();
            }).then(()=>{
                observer.next(true)
            }).catch(()=>observer.next(false))
        })
    }

    getRecentHistorical(params: { userid: string, limit: number }): Observable<HistoricModel[]> {
        return this.listen(query(collection(this.db, `users/${params.userid}/historical`), orderBy('date', 'desc'), limit(params.limit)));
    }

    getHistoricalSince(params: { userid: string, since: Date }): Observable<HistoricModel[]> {
        return this.listen(query(collection(this.db, `users/${params.userid}/historical`), where('date', '>=', params.since), orderBy('date', 'asc')));
    }

    // The query's records, again on every change; unsubscribing closes the listener.
    private listen(q: Query): Observable<HistoricModel[]> {
        return new Observable<HistoricModel[]>(observer=> {
            return onSnapshot(q, snapshot=>{
                observer.next(snapshot.docs.map(record=>{
                    const data = record.data();
                    return this.mapper.mapFrom({
                        productId: data['productId'],
                        productCode: data['productCode'] ?? '',
                        userid: data['userid'],
                        date: data['date'] instanceof Timestamp ? data['date'].toDate() : new Date(data['date']),
                    });
                }));
            }, error=>observer.error(error));
        })
    }
}
