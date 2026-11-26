import { ProductList } from "./product-list";
import { ProductModel } from "./product-model";
import { UserModel } from "./user-model";

export interface ItemModel {
    useruid:string;
    listName:string;
    product:ProductModel
    quantity:number;
    order:number;    
}

