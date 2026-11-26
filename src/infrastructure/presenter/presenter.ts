import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ActiveList } from "src/domain/entities/active-list";
import { ActiveSections } from "src/domain/entities/active-sections";
import { ActiveUser } from "src/domain/entities/active-user";
import { ItemsInActiveList } from "src/domain/entities/items-in-active-list";
import { ItemsNotInActiveList } from "src/domain/entities/items-not-in-active-list";
import { ItemModel } from "src/domain/models/item-model";
import { ListModel } from "src/domain/models/list-model";
import { SectionModel } from "src/domain/models/section-model";
import { UserModel } from "src/domain/models/user-model";
import { TranslatorFactory } from "../translator/translator-factory";
import { SpanishFactory } from "../translator/spanish-factory";
import { ItemsRecentlyPurchased } from "src/domain/entities/items-recently-purchased";

@Injectable({
    providedIn:'root'
})

export class Presenter {
    user: Observable<UserModel>   //todo debería ser un userEntity no un userModel
    list:Observable<ListModel> //todo debería ser un listEntity no un listModel
    sections:Observable<SectionModel[]>
    itemsInList:Observable<ItemModel[]>
    itemsNotInList:Observable<ItemModel[]>
    itemsRecentlyPurchased:Observable<ItemModel[]>

    constructor(
        activeUser:ActiveUser,
        activeList:ActiveList,
        activeSections:ActiveSections,
        itemsInActiveList:ItemsInActiveList,
        itemsNotInActiveList:ItemsNotInActiveList,
        itemsRecentlyPurchased:ItemsRecentlyPurchased
    ) {    
        this.user=new Observable(observer=>{
            activeUser.userSubject.subscribe(user=> {
                observer.next(user)
            }
            )
        })            
        
        this.list=new Observable(observer=>{
            activeList.listSubject.subscribe(list=>{
                observer.next(list)
            })    
        })

        this.sections=new Observable(observer=>{
            activeSections.sectionsSubject.subscribe(sections=>{
                observer.next(sections)
            })
        })

        this.itemsInList=new Observable(observer=>{
            itemsInActiveList.itemsSubject.subscribe(items=>{
                console.log('listmode itemsInActiveList.itemsSubject',items);
                observer.next(items)
            })
        })

        this.itemsNotInList=new Observable(observer=>{
            itemsNotInActiveList.itemsSubject.subscribe(items=>{
                observer.next(items)
            })
        })        
        
        this.itemsRecentlyPurchased= new Observable(observer=> {
            itemsRecentlyPurchased.itemsSubject.subscribe(items=>{
                observer.next(items)
            })
        })
    }

}
