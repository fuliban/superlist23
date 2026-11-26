import { Observable } from "rxjs";
import { ProductModel } from "../models/product-model";

export abstract class ProductRepository {
    abstract getProduct(params:{productid:string, userid:string}):Observable<ProductModel>

    abstract getProductByCode(params:{productCode:string, userid:string}):Observable<ProductModel>
}
