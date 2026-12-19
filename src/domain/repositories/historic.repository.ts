import { Observable } from "rxjs";
import { HistoricModel } from "../models/historic-model";

export abstract class HistoricRepository {
    abstract createHistorical(params:{productid:string,productcode:string, userid:string, date:Date}): Observable<boolean>
    // Deletes the record of one purchase: the one of that product written with that exact date.
    abstract deleteHistorical(params:{productid:string, userid:string, date:Date}): Observable<boolean>
    // The most recent purchases, newest first; emits again whenever they change.
    abstract getRecentHistorical(params:{userid:string, limit:number}): Observable<HistoricModel[]>
    // Every purchase from that date on, oldest first; emits again whenever they change.
    abstract getHistoricalSince(params:{userid:string, since:Date}): Observable<HistoricModel[]>
}
