import { GetProductUsecase } from "../application/usecases/get-product.usecase";
import { ProductRepository } from "../domain/repositories/product.repository";

export class UsecaseFactory {
    getProductFactory=(productRepo:ProductRepository)=> new GetProductUsecase(productRepo)
}
