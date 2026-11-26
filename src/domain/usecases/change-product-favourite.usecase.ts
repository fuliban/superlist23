import { Observable } from "rxjs";
import { UseCase } from "../base/use-case";
import { ItemModel } from "../models/item-model";
import { ProductRepository } from "../repositories/product.repository";

export class ChangeProductFavouriteUsecase implements UseCase<{item:ItemModel},boolean> {
    constructor(
        private productRepo:ProductRepository
    ) {
        
    }
    execute(params: { item: ItemModel; }): Observable<boolean> {
        return new Observable(observer=> {
            const favourite=!params.item.product.favourite;
            
            this.productRepo.markAsFavourite({productid:params.item.product.uid,userid:params.item.useruid, favourite}).subscribe(value=> {                                        
                observer.next(value)
            }
            )
        })
    }    
}