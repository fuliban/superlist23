import { Observable } from "rxjs";
import { SectionModel } from "../models/section-model";
import { ItemModel } from "../models/item-model";

export abstract class ListRepository {
    // Sections sorted by `order`.
    abstract getSections(params:{useruid: string, listname: string}): Observable<SectionModel[]>

    // Persists the `order` of each section.
    abstract saveSectionsOrder(params:{useruid: string, sections: SectionModel[]}): Observable<boolean>

    abstract createSection(params:{useruid: string, section: SectionModel}): Observable<boolean>

    // Renames the section and moves its products to the new name, in one atomic write.
    abstract renameSection(params:{useruid: string, oldName: string, newName: string}): Observable<boolean>

    abstract getItemsInList(params:{useruid:string, listname:string}):Observable<ItemModel[]>

    abstract getItemsNotInList(params:{useruid:string, listname:string}):Observable<ItemModel[]>

    // Items purchased within the last `minutes` minutes. Re-emits as items fall out of the window.
    abstract getItemsRecentlyPurchased(params:{useruid:string, listname:string, minutes:number}):Observable<ItemModel[]>

    abstract addItemToList(params:{productid:string,userid:string, listname:string}):Observable<boolean>

    abstract removeItemFromList(params:{productid:string,userid:string, listname:string}):Observable<boolean>

    // Takes the item out of the list and records it as purchased at `date`.
    abstract purchaseItem(params:{productid:string,userid:string, listname:string, date:Date}):Observable<boolean>

    abstract increaseQuantity(params:{productid:string,userid:string, listname:string}): Observable<number>

    abstract decreaseQuantity(params:{productid:string,userid:string, listname:string}): Observable<number>
}

