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
// user's products (in the list or not). Records written by the old app version have no
// productId, only productCode, so those are matched by code. Keeps emitting while the
// history or the products change; unsubscribing closes the Firestore listener.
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
                description:(record.productid && names.byId.get(record.productid))
                    || (record.productcode && names.byCode.get(record.productcode))
                    || record.productcode,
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
    private productNames(): Observable<{byId:Map<string,string>, byCode:Map<string,string>}> {
        return merge(of(null), this.itemsInList.itemsSubject, this.itemsNotInList.itemsSubject).pipe(
            map(()=>{
                const products=[...this.itemsInList.getItemsInActiveList(), ...this.itemsNotInList.getItemsNotInActiveList()]
                    .map(item=>item.product);
                return {
                    byId:new Map(products.map(product=>[product.uid, product.description] as [string,string])),
                    byCode:new Map(products.filter(product=>product.code).map(product=>[product.code, product.description] as [string,string])),
                };
            })
        );
    }
}
