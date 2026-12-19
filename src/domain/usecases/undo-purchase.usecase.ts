import { Observable, of, switchMap, take } from "rxjs";
import { UseCase } from "../base/use-case";
import { ItemModel } from "../models/item-model";
import { ListRepository } from "../repositories/list.repository";
import { HistoricRepository } from "../repositories/historic.repository";

// Unchecking a recently purchased product: it goes back to the shopping list and
// the historical record of that purchase is deleted, so the purchase no longer counts.
export class UndoPurchaseUsecase implements UseCase<{item:ItemModel, listname:string},boolean> {
    constructor (
        private listRepo:ListRepository,
        private historicRepo:HistoricRepository
    ) {
    }

    execute(params: { item:ItemModel, listname:string }): Observable<boolean> {
        const product=params.item.product;
        const userid=params.item.useruid;
        return this.listRepo.addItemToList({productid:product.uid, userid, listname:params.listname}).pipe(
            take(1),
            switchMap(added=>{
                if (!added) return of(false);
                // lastBuy is the date of the purchase being undone; without it there is no record to find.
                if (!product.lastBuy) return of(true);
                return this.historicRepo.deleteHistorical({productid:product.uid, userid, date:product.lastBuy}).pipe(take(1));
            })
        );
    }
}
