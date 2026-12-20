import { combineLatest, map, Observable, switchMap } from "rxjs";
import { UseCase } from "../base/use-case";
import { PurchaseHistoryEntry } from "../models/purchase-history-entry";
import { HistoricRepository } from "../repositories/historic.repository";
import { ActiveUser } from "../entities/active-user";
import { ItemsInActiveList } from "../entities/items-in-active-list";
import { ItemsNotInActiveList } from "../entities/items-not-in-active-list";
import { loadedUser, productLookup, productSummary } from "./historic-helpers";

// The most recent purchases with the name of each product, newest first.
// Keeps emitting while the history or the products change; unsubscribing closes the Firestore listener.
export class GetPurchaseHistoryUsecase implements UseCase<{limit:number}, PurchaseHistoryEntry[]> {
    constructor (
        private historicRepo:HistoricRepository,
        private activeUser:ActiveUser,
        private itemsInList:ItemsInActiveList,
        private itemsNotInList:ItemsNotInActiveList
    ) {
    }

    execute(params: { limit:number }): Observable<PurchaseHistoryEntry[]> {
        return loadedUser(this.activeUser).pipe(
            switchMap(user=>combineLatest([
                this.historicRepo.getRecentHistorical({userid:user.id, limit:params.limit}),
                productLookup(this.itemsInList, this.itemsNotInList),
            ])),
            map(([records, products])=>records.map(record=>({
                productid:record.productid,
                productcode:record.productcode,
                ...productSummary(products, record.productid, record.productcode),
                date:record.date,
            })))
        );
    }
}
