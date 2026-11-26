import { Observable } from "rxjs";
import { ProductModel } from "../models/product-model";

export abstract class ProductRepository {
    // Emits undefined when the product does not exist.
    abstract getProduct(params:{productid:string, userid:string}):Observable<ProductModel | undefined>

    abstract getProductByCode(params:{productCode:string, userid:string}):Observable<ProductModel>
}
