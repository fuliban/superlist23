import { Observable } from "rxjs";
import { UseCase } from "../base/use-case";
import { ItemModel } from "../models/item-model";
import { ListRepository } from "../repositories/list.repository";

export class IncreaseQuantityUsecase implements UseCase <{item:ItemModel},number> {
    constructor(
        private listRepo:ListRepository
    ) {
        
    }

    execute(params: { item: ItemModel; }): Observable<number> {
        return new Observable(observer=> {
            this.listRepo.increaseQuantity({productid:params.item.product.uid,userid:params.item.useruid,listname:params.item.listName}).subscribe(value=>
                observer.next(value)
            )
        })
    }
}
