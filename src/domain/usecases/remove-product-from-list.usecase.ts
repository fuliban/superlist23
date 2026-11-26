import { Observable } from "rxjs";
import { UseCase } from "../base/use-case";
import { ItemModel } from "../models/item-model";
import { AppService } from "../app.service";
import { ListRepository } from "../repositories/list.repository";

export class RemoveProductFromListUsecase implements UseCase<{item:ItemModel},boolean> {
    constructor (
        private listRepo:ListRepository
    ) {

    }
    execute(params: { item: ItemModel; }): Observable<boolean> {
        return new Observable(observer=> {
            this.listRepo.removeItemFromList({productid:params.item.product.uid,userid:params.item.useruid,listname:params.item.listName}).subscribe(value=>{                          
                observer.next(value)
            }) 
        })
    }
}
