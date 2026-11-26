import { Observable } from "rxjs";
import { UseCase } from "../base/use-case";
import { ItemModel } from "../models/item-model";
import { ListRepository } from "../repositories/list.repository";
import { HistoricRepository } from "../repositories/historic.repository";

export class PurchaseProductUsecase implements UseCase<{item:ItemModel},boolean> {
    constructor (
        private listRepo:ListRepository,
        private historicRepo:HistoricRepository
    ) {

    }
    execute(params: { item: ItemModel; }): Observable<boolean> {
        return new Observable(observer=> {
            console.log('PurchaseProductUsecase.execute',params.item);
                        
            this.listRepo.removeItemFromList({productid:params.item.product.uid,userid:params.item.useruid,listname:params.item.listName}).subscribe(value=>{                          
                this.historicRepo.createHistorical({productid:params.item.product.uid,productcode:params.item.product.code,userid:params.item.useruid,date:new Date(Date.now())}).subscribe(value=>{
                    observer.next(value)
                })                
            }) 
        })
    }
}


