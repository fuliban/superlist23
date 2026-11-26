import { Observable } from "rxjs";

export abstract class ProductRepository {
    abstract markAsFavourite(params:{productid:string,userid: string,favourite:boolean}):Observable<boolean>

}
