import { Injectable } from "@angular/core";
import { ItemModel } from "../models/item-model";
import { Subject } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class ItemsNotInActiveList {
    private items:ItemModel[]
    public itemsSubject:Subject<ItemModel[]>

    constructor() {
        this.items=[];
        this.itemsSubject=new Subject();        
    }

    setItemsNotInActiveList(items:ItemModel[]) {
        this.items=items
        this.itemsSubject.next(items)
    }

    getItemsNotInActiveList():ItemModel[] {
        return this.items
    }    
}
