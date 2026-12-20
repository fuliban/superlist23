import { combineLatest, map, Observable, switchMap } from "rxjs";
import { UseCase } from "../base/use-case";
import { estimatePurchaseFrequencies, FREQUENCY_WINDOW_DAYS, PurchaseFrequency } from "../models/purchase-frequency";
import { HistoricRepository } from "../repositories/historic.repository";
import { ActiveUser } from "../entities/active-user";
import { ItemsInActiveList } from "../entities/items-in-active-list";
import { ItemsNotInActiveList } from "../entities/items-not-in-active-list";
import { loadedUser, productLookup, productSummary } from "./historic-helpers";

export interface FrequentProduct extends PurchaseFrequency {
    description:string;
    // The product's photo, '' when it has none.
    photo:string;
}

// How often each product is bought, from the last FREQUENCY_WINDOW_DAYS of history,
// most frequent first (see estimatePurchaseFrequencies). Keeps emitting while the history
// or the products change; unsubscribing closes the Firestore listener.
export class GetFrequentProductsUsecase implements UseCase<void, FrequentProduct[]> {
    constructor (
        private historicRepo:HistoricRepository,
        private activeUser:ActiveUser,
        private itemsInList:ItemsInActiveList,
        private itemsNotInList:ItemsNotInActiveList,
        private now:()=>Date=()=>new Date()
    ) {
    }

    execute(): Observable<FrequentProduct[]> {
        const since=new Date(this.now().getTime()-FREQUENCY_WINDOW_DAYS*24*60*60*1000);
        return loadedUser(this.activeUser).pipe(
            switchMap(user=>combineLatest([
                this.historicRepo.getHistoricalSince({userid:user.id, since}).pipe(
                    map(records=>estimatePurchaseFrequencies(records, this.now()))
                ),
                productLookup(this.itemsInList, this.itemsNotInList),
            ])),
            map(([frequencies, products])=>frequencies.map(frequency=>({
                ...frequency,
                ...productSummary(products, frequency.productid, frequency.productcode),
            })))
        );
    }
}
