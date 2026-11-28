import { Injectable } from "@angular/core";
import { FirebaseApp, initializeApp } from "firebase/app";
import { addDoc, collection, doc, DocumentData, DocumentReference, Firestore, getDoc, getDocs, getFirestore, onSnapshot, query, updateDoc, where, writeBatch } from "firebase/firestore";
import { map, Observable, of, timestamp } from "rxjs";
import { Mapper } from "src/base/utils/mapper";
import { SectionModel } from "src/domain/models/section-model";
import { UserModel } from "src/domain/models/user-model";
import { ListRepository } from "src/domain/repositories/list.repository";
import { environment } from "src/environments/environment";
import { ListRepoMapper } from "./mapper/list-repo-mapper";
import { ItemModel } from "src/domain/models/item-model";
import { ProductModel } from "src/domain/models/product-model";
import { Timestamp } from "firebase/firestore"


@Injectable({
    providedIn: 'root'
})


export class FirebaseListRepo implements ListRepository {
    firebaseApp: FirebaseApp
    db:Firestore

    mapper:ListRepoMapper

    constructor (
        mapper:ListRepoMapper    
    ) {           
        this.firebaseApp = initializeApp (environment.firebaseConfig);    
        this.db = getFirestore(this.firebaseApp);                 

        this.mapper=mapper;
    }

    decreaseQuantity(params: { productid: string; userid: string; listname: string; }): Observable<number> {
        return new Observable(observer=>{
            const product=doc(this.db, `users/${params.userid}/products/${params.productid}`);
            
            getDoc(product).then(docSnap=> {
                if (docSnap.exists()) {
                    let quantity=docSnap.data()['quantity'] || 0;
                    quantity--;
                    updateDoc(product, {quantity}).then(()=>{
                        observer.next(quantity);
                    })
        
                    console.log("Document data:", docSnap.data());
                } else {
                    observer.next(0)
                }    
            }
            )

            return {unsubscribe(){}}
        }) 
    }
    
    increaseQuantity(params: { productid: string; userid: string; listname: string; }): Observable<number> {
        return new Observable(observer=>{
            const product=doc(this.db, `users/${params.userid}/products/${params.productid}`);
            
            getDoc(product).then(docSnap=> {
                if (docSnap.exists()) {
                    let quantity=docSnap.data()['quantity'] || 0;
                    quantity++;
                    updateDoc(product, {quantity}).then(()=>{
                        observer.next(quantity);
                    })
        
                    console.log("Document data:", docSnap.data());
                } else {
                    observer.next(0)
                }    
            }
            )

            return {unsubscribe(){}}
        }) 
    }
    
    removeItemFromList(params: { productid: string; userid: string; listname: string; }): Observable<boolean> {
        return new Observable(observer=>{
            const product=doc(this.db, `users/${params.userid}/products/${params.productid}`);
            updateDoc(product, {status:''}).then(()=>{
                observer.next(true);
            })

            return {unsubscribe(){}}
        })
    }

    purchaseItem(params: { productid: string; userid: string; listname: string; date: Date; }): Observable<boolean> {
        return new Observable(observer=>{
            const product=doc(this.db, `users/${params.userid}/products/${params.productid}`);
            updateDoc(product, {status:'C', lastBuy:params.date}).then(()=>{
                observer.next(true);
            }).catch(()=>observer.next(false))
        })
    }

    addItemToList(params: { productid: string; userid: string; listname: string; }): Observable<boolean> {
        return new Observable(observer=>{
            const product=doc(this.db, `users/${params.userid}/products/${params.productid}`);
            updateDoc(product, {status:'P'}).then(()=>{
                observer.next(true);
            })

            return {unsubscribe(){}}
        })
    }

    getItemsInList(params: { useruid: string; listname: string; }): Observable<ItemModel[]> {
        return new Observable<ItemModel[]> ( observer=> {
             
            const q = query(collection(this.db, `users/${params.useruid}/products`), where("status", "==", 'P'));
            return onSnapshot(q, (querySnapshot) => {
                observer.next(querySnapshot.docs.map(doc=>this.fromFireBaseToProduct(doc.data(),doc.id,params.useruid, params.listname)));
            }, error=>observer.error(error));
        })
    }

    getItemsNotInList(params: { useruid: string; listname: string; }): Observable<ItemModel[]> {
        return new Observable<ItemModel[]> ( observer=> {
             
            const q = query(collection(this.db, `users/${params.useruid}/products`), where("status", "!=", 'P'));
            return onSnapshot(q, (querySnapshot) => {
                observer.next(querySnapshot.docs.map(doc=>this.fromFireBaseToProduct(doc.data(),doc.id,params.useruid, params.listname)));
            }, error=>observer.error(error));
        })
    }

    

    getItemsRecentlyPurchased(params: { useruid: string; listname: string; minutes: number; }): Observable<ItemModel[]> {
        return new Observable<ItemModel[]>(observer=>{
            let purchased:ItemModel[]=[];

            const emitRecent=()=>{
                const since=Date.now()-params.minutes*60000;
                observer.next(purchased.filter(item=>item.product.lastBuy && item.product.lastBuy.getTime()>=since));
            };

            const q = query(collection(this.db, `users/${params.useruid}/products`), where("status", "==", 'C'));
            const unsubscribeSnapshot=onSnapshot(q, (querySnapshot) => {
                purchased=querySnapshot.docs.map(doc=>this.fromFireBaseToProduct(doc.data(),doc.id,params.useruid,params.listname));
                emitRecent();
            }, error=>observer.error(error));

            // Re-filter every minute so items drop out when the window expires, even without Firestore changes.
            const timer=setInterval(emitRecent, 60000);

            return ()=>{
                clearInterval(timer);
                unsubscribeSnapshot();
            }
        })
    }


    getSections(params:{useruid: string, listname: string}): Observable<SectionModel[]> {
        return new Observable<SectionModel[]> ((observer)=>{
            const q = query(collection(this.db, `users/${params.useruid}/sections`));
            return onSnapshot(q, (querySnapshot) => {
                const sections=querySnapshot.docs.map(doc=>this.fromFireBaseToSection(doc.data(),params.useruid));
                observer.next(sections.sort((a,b)=>(a.order ?? 0)-(b.order ?? 0)));
            }, error=>observer.error(error));
        })
    }

    saveSectionsOrder(params: { useruid: string; sections: SectionModel[]; }): Observable<boolean> {
        return new Observable(observer=>{
            // Section documents are identified by name (the id is not part of SectionModel).
            getDocs(collection(this.db, `users/${params.useruid}/sections`)).then(snapshot=>{
                const orderByName=new Map(params.sections.map(section=>[section.name, section.order]));
                const batch=writeBatch(this.db);
                snapshot.docs.forEach(doc=>{
                    const order=orderByName.get(doc.data()['name']);
                    if (order!==undefined) batch.update(doc.ref, {order});
                });
                return batch.commit();
            }).then(()=>observer.next(true))
              .catch(()=>observer.next(false));
        })
    }

    createSection(params: { useruid: string; section: SectionModel; }): Observable<boolean> {
        return new Observable(observer=>{
            addDoc(collection(this.db, `users/${params.useruid}/sections`), {name:params.section.name, order:params.section.order})
                .then(()=>observer.next(true))
                .catch(()=>observer.next(false));
        })
    }

    renameSection(params: { useruid: string; oldName: string; newName: string; }): Observable<boolean> {
        return new Observable(observer=>{
            const sections=query(collection(this.db, `users/${params.useruid}/sections`), where("name", "==", params.oldName));
            const products=query(collection(this.db, `users/${params.useruid}/products`), where("section", "==", params.oldName));

            Promise.all([getDocs(sections), getDocs(products)]).then(([sectionDocs, productDocs])=>{
                if (sectionDocs.empty) throw new Error(`Section ${params.oldName} not found`);

                const batch=writeBatch(this.db);
                sectionDocs.docs.forEach(doc=>batch.update(doc.ref, {name:params.newName}));
                productDocs.docs.forEach(doc=>batch.update(doc.ref, {section:params.newName}));
                return batch.commit();
            }).then(()=>observer.next(true))
              .catch(()=>observer.next(false));
        })
    }

    fromFireBaseToSection=(data:DocumentData, useruid:string): SectionModel => {
        return <SectionModel> {name:data['name'],order:data['order'],useruid:useruid} ;
    }

    fromFireBaseToProduct=(data:DocumentData, productId:string,useruid: string, listName: string): ItemModel => {
        const p:ProductModel= {uid: productId,
            useruid,
            code: data['code'],
            description: data['desc'],
            sectionName:data['section'],
            photo: data['urlImg'],
            lastBuy: data['lastBuy'] instanceof Timestamp ? data['lastBuy'].toDate() : undefined,
            favourite: data['favourite'],
        }
        
        return <ItemModel> {product:p,useruid,listName,quantity:data['quantity'],order:0} ;                
    }

}
