import { UserModel } from "./user-model";
import { ItemModel } from "./item-model";

export interface ProductList {    
    id: String;
    userid:String;
    name: String;
    listItem: ItemModel[];
}
