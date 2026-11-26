import { Observable, of } from "rxjs";
import { UseCase } from "src/domain/base/use-case";
import { ActiveUser } from "src/domain/entities/active-user";
import { ProductModel } from "../../domain/models/product-model";
import { ProductRepository } from "../../domain/repositories/product.repository";

export class CreateProductUsecase implements UseCase<{product:ProductModel}, boolean> {
    constructor(
        private productRepo:ProductRepository,
        private activeUser:ActiveUser
    ) {
    }

    execute(params: { product: ProductModel; }): Observable<boolean> {
        if (!params.product.code) return of(false);
        return this.productRepo.createProduct({product:params.product, userid:this.activeUser.getUser().id});
    }
}
