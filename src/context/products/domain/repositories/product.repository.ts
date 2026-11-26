import { Observable } from "rxjs";
import { ProductModel } from "../models/product-model";

export abstract class ProductRepository {
    // Emits undefined when the product does not exist.
    abstract getProduct(params:{productid:string, userid:string}):Observable<ProductModel | undefined>

    // Emits once (undefined when no product has that code) and completes.
    abstract getProductByCode(params:{productCode:string, userid:string}):Observable<ProductModel | undefined>

    // Creates the product outside the shopping list. Emits true on success.
    abstract createProduct(params:{product:ProductModel, userid:string}):Observable<boolean>

    // Updates the editable fields (code, description, section, favourite, photo). Emits true on success.
    abstract updateProduct(params:{product:ProductModel, userid:string}):Observable<boolean>
}
