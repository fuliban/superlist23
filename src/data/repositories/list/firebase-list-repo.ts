import { Injectable } from "@angular/core";
import { FirebaseApp, initializeApp } from "firebase/app";
import { collection, doc, DocumentData, DocumentReference, Firestore, getDoc, getFirestore, onSnapshot, query, updateDoc, where } from "firebase/firestore";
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
            onSnapshot(q, (querySnapshot) => {
                const items:ItemModel[] = [];
                querySnapshot.forEach((doc) => {
                    const item=<ItemModel>{

                    }
                    items.push(this.fromFireBaseToProduct(doc.data(),doc.id,params.useruid, params.listname));              
            });
                    
            observer.next(items);
            });

            return {unsubscribe(){}}
        })
    }

    getItemsNotInList(params: { useruid: string; listname: string; }): Observable<ItemModel[]> {
        return new Observable<ItemModel[]> ( observer=> {
             
            const q = query(collection(this.db, `users/${params.useruid}/products`), where("status", "!=", 'P'));
            onSnapshot(q, (querySnapshot) => {
                const items:ItemModel[] = [];
                querySnapshot.forEach((doc) => {
                    const item=<ItemModel>{

                    }
                    items.push(this.fromFireBaseToProduct(doc.data(),doc.id,params.useruid, params.listname));              
            });
                    
            observer.next(items);
            });

            return {unsubscribe(){}}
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
            onSnapshot(q, (querySnapshot) => {
                const sections:SectionModel[] = [];
                querySnapshot.forEach((doc) => {                    
                    const sec:SectionModel=this.fromFireBaseToSection(doc.data(),params.useruid)
                    sections.push(sec);
                });
                          
                observer.next(sections);
              });

            return {unsubscribe(){}}
        }

        )
              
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
