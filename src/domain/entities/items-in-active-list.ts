import { Injectable } from "@angular/core";
import { ItemModel } from "../models/item-model";
import { Subject } from "rxjs";

@Injectable({
    providedIn: 'root'
})

export class ItemsInActiveList {
    private items:ItemModel[]
    public itemsSubject:Subject<ItemModel[]>

    constructor() {
        this.items=[];
        this.itemsSubject=new Subject();        
    }

    setItemsInActiveList(items:ItemModel[]) {
        this.items=items
        console.log('setItemsInActiveList',items)
        this.itemsSubject.next(items)
    }

    getItemsInActiveList():ItemModel[] {
        return this.items
    }
}
