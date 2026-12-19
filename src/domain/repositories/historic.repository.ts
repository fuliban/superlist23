import { Observable } from "rxjs";

export abstract class HistoricRepository {
    abstract createHistorical(params:{productid:string,productcode:string, userid:string, date:Date}): Observable<boolean>
    // Deletes the record of one purchase: the one of that product written with that exact date.
    abstract deleteHistorical(params:{productid:string, userid:string, date:Date}): Observable<boolean>
}
