import { Observable, of } from "rxjs";
import { UseCase } from "src/domain/base/use-case";
import { ActiveUser } from "src/domain/entities/active-user";
import { ProductModel } from "../../domain/models/product-model";
import { ProductRepository } from "../../domain/repositories/product.repository";

export class UpdateProductUsecase implements UseCase<{product:ProductModel}, boolean> {
    constructor(
        private productRepo:ProductRepository,
        private activeUser:ActiveUser
    ) {
    }

    execute(params: { product: ProductModel; }): Observable<boolean> {
        if (!params.product.code || !params.product.uid) return of(false);
        return this.productRepo.updateProduct({product:params.product, userid:this.activeUser.getUser().id});
    }
}
