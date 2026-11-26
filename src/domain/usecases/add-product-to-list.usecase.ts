import { Observable } from "rxjs";
import { UseCase } from "../base/use-case";
import { ItemModel } from "../models/item-model";
import { ListRepository } from "../repositories/list.repository";
import { AppService } from "../app.service";
import { ProductModel } from "../models/product-model";
import { ActiveUser } from "../entities/active-user";

export class AddProductToListUsecase implements UseCase<{productid:string,listname:string},boolean> {
    constructor (
        private listRepo:ListRepository,
        private activeUser:ActiveUser
    ) {
        
    } 

    execute(params: { productid:string,listname:string; }): Observable<boolean> {
        return new Observable(observer=> {
            console.log('AddProductToListUsecase',this.activeUser)
            if (this.activeUser.getUser()) {
                this.listRepo.addItemToList({productid:params.productid,userid:this.activeUser.getUser().id,listname:params.listname}).subscribe(value=>{
                    observer.next(value)
                })                
            }
        })
    }
}
