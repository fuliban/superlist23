import { Observable } from "rxjs";
import { SectionModel } from "../models/section-model";
import { ItemModel } from "../models/item-model";

export abstract class ListRepository {
    abstract getSections(params:{useruid: string, listname: string}): Observable<SectionModel[]>

    abstract getItemsInList(params:{useruid:string, listname:string}):Observable<ItemModel[]>

    abstract getItemsNotInList(params:{useruid:string, listname:string}):Observable<ItemModel[]>

    abstract getItemsRecentlyPurchased(params:{useruid:string, listname:string}):Observable<ItemModel[]>

    abstract addItemToList(params:{productid:string,userid:string, listname:string}):Observable<boolean>

    abstract removeItemFromList(params:{productid:string,userid:string, listname:string}):Observable<boolean>

    abstract increaseQuantity(params:{productid:string,userid:string, listname:string}): Observable<number>

    abstract decreaseQuantity(params:{productid:string,userid:string, listname:string}): Observable<number>
}

