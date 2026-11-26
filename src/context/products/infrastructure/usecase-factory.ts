import { GetProductUsecase } from "../application/usecases/get-product.usecase";
import { ProductRepository } from "../domain/repositories/product.repository";
import { ActiveUser } from "src/domain/entities/active-user";

export class UsecaseFactory {
    getProductFactory=(productRepo:ProductRepository, activeUser:ActiveUser)=> new GetProductUsecase(productRepo, activeUser)
}
