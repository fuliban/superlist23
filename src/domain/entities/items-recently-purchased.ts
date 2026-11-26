import { Injectable } from "@angular/core";
import { ItemModel } from "../models/item-model";
import { Subject } from "rxjs";

@Injectable({
    providedIn: 'root'
})

export class ItemsRecentlyPurchased {
    private items:ItemModel[]
    public itemsSubject:Subject<ItemModel[]>
    
    constructor() {
        this.items=[];
        this.itemsSubject=new Subject();        
    }

    setItemsRecentlyPurchased(items:ItemModel[]) {
        this.items=items
        this.itemsSubject.next(items)
    }

    getItemsRecentlyPurchased():ItemModel[] {
        return this.items
    }   
}

