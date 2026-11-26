import { Observable } from "rxjs";

export abstract class HistoricRepository {
    abstract createHistorical(params:{productid:string,productcode:string, userid:string, date:Date}): Observable<boolean>    
}
