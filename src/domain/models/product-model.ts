import { UserModel } from "./user-model";
import { SectionModel } from "./section-model"

export interface ProductModel {
    uid: string;
    code:string;
    description:string;
    photo:string;
    useruid:string;
    sectionName:string;
    lastBuy:Date | undefined;
    favourite:boolean
}


