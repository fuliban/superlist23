import { combineLatest, filter, map, merge, Observable, of, switchMap, take } from "rxjs";
import { UseCase } from "../base/use-case";
import { PurchaseHistoryEntry } from "../models/purchase-history-entry";
import { UserModel } from "../models/user-model";
import { HistoricRepository } from "../repositories/historic.repository";
import { ActiveUser } from "../entities/active-user";
import { ItemsInActiveList } from "../entities/items-in-active-list";
import { ItemsNotInActiveList } from "../entities/items-not-in-active-list";

// The most recent purchases with the name of each product, newest first.
// The historical records only keep the product's id and code, so the name comes from the
// user's products (in the list or not). Keeps emitting while the history or the products change;
// unsubscribing closes the Firestore listener.
export class GetPurchaseHistoryUsecase implements UseCase<{limit:number}, PurchaseHistoryEntry[]> {
    constructor (
        private historicRepo:HistoricRepository,
        private activeUser:ActiveUser,
        private itemsInList:ItemsInActiveList,
        private itemsNotInList:ItemsNotInActiveList
    ) {
    }

    execute(params: { limit:number }): Observable<PurchaseHistoryEntry[]> {
        return this.user().pipe(
            switchMap(user=>combineLatest([
                this.historicRepo.getRecentHistorical({userid:user.id, limit:params.limit}),
                this.productNames(),
            ])),
            map(([records, names])=>records.map(record=>({
                productid:record.productid,
                description:names.get(record.productid) ?? record.productcode,
                date:record.date,
            })))
        );
    }

    // After reloading the page the user may still be loading.
    private user(): Observable<UserModel> {
        const user=this.activeUser.getUser();
        if (user?.id) return of(user);
        return this.activeUser.userSubject.pipe(filter(user=>!!user?.id), take(1));
    }

    // The entities' Subjects do not replay, so start from their getters.
    private productNames(): Observable<Map<string,string>> {
        return merge(of(null), this.itemsInList.itemsSubject, this.itemsNotInList.itemsSubject).pipe(
            map(()=>new Map(
                [...this.itemsInList.getItemsInActiveList(), ...this.itemsNotInList.getItemsNotInActiveList()]
                    .map(item=>[item.product.uid, item.product.description] as [string,string])
            ))
        );
    }
}
