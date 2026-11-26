import { ProductList } from "./product-list";

export interface UserModel {
    id: string;
    email:string;
    photo: string;
    name: string;    
    lists?: ProductList[];
}

