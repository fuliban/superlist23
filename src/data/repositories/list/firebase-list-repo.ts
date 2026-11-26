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

    

    timestampToDate(timestamp:any):Date {
    
        if (timestamp) {
            return new Date(timestamp.seconds * 1000);      
        }
        else return new Date(1900,0,1);       
    }

    getItemsRecentlyPurchased(params: { useruid: string; listname: string; }): Observable<ItemModel[]> {
        return new Observable(observer=>{
            this.getItemsNotInList(params).subscribe(items=>{
                //console.log('recentlypurchased from',items.map(x=>(x.product.lastBuy==undefined?Date.now():this.timestampToDate(x.product.lastBuy))));
                //console.log('recentlypurchased from',items.map(x=>(this.timestampToDate(x.product.lastBuy))));
                
                const d= items[1].product.lastBuy 
                
                //console.log(this.timestampToDate(d));

                //console.log(d?.getDate());
                

                //console.log( Timestamp.fromDate());
                
                //const timeObj = new Timestamp(timeStamp.seconds);

                //console.log(timeObj instanceof Timestamp)
                //console.log(timeObj.toDate());


                //console.log( d?.toString() );
                //console.log(timeStamp)
                //timeStamp=1629818960
                //console.log(timeStamp)
                //var dateFormat = new Date(timeStamp);
                //console.log(dateFormat);
                
                //const timestamp = new timestamp .Timestamp(jsonTimestamp.seconds, jsonTimestamp.nanoseconds)
                const itemsRecentlyPurchased=items.filter(item=> {
                    if (item && item.product && item.product.lastBuy) {
                        //const lastBuy= item.product.lastBuy==undefined?Date.now():this.timestampToDate(item.product.lastBuy)                        
                        
                        const lastBuyDate:Date=this.timestampToDate(item.product.lastBuy)
                        console.log('lastBuyDate',lastBuyDate);
                        
                        const minutesSinceLastBuy=((Date.now()-lastBuyDate.getTime())/60000);

                        if (minutesSinceLastBuy<6000) {
                            console.log('   dif',minutesSinceLastBuy);
                            return 1
                        }
                        //&& this.timestampToDate(item.product.lastBuy) && (this.timestampToDate(item.product.lastBuy).getTime()>=Date.now())
                        
                    }
                    return 0
                }
                )
                //observer.next(itemsRecentlyPurchased)
                //observer.next(items.filter(item=>item && item.product && item.product.lastBuy && (item.product.lastBuy.getTime()>=Date.now())))
            })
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
            lastBuy: data['lastBuy'],
            favourite: data['favourite'],
        }
        
        return <ItemModel> {product:p,useruid,listName,quantity:data['quantity'],order:0} ;                
    }

}
