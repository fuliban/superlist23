import { Observable } from "rxjs";
import { UseCase } from "src/domain/base/use-case";
import { ProductModel } from "../../domain/models/product-model";
import { ProductRepository } from "../../domain/repositories/product.repository";
import { ActiveUser } from "src/domain/entities/active-user";

export class GetProductUsecase implements UseCase<{productid:string},ProductModel> {
    constructor(
        private productRepo: ProductRepository,
        private activeUser:ActiveUser
    ) {        
    }

    execute(params: { productid: string }): Observable<ProductModel> {
        return new Observable(observer=>{
            if (this.activeUser) {                
                this.productRepo.getProduct({productid:params.productid,userid:this.activeUser.getUser().id}).subscribe(value=>{
                    observer.next(value);
                })    
            }
        })
    }
}
