import { Injectable } from "@angular/core";
import { GetProductUsecase } from "../application/usecases/get-product.usecase";
import { CreateProductUsecase } from "../application/usecases/create-product.usecase";
import { UpdateProductUsecase } from "../application/usecases/update-product.usecase";
import { GenerateProductCodeUsecase } from "../application/usecases/generate-product-code.usecase";
import { ProductRepository } from "../domain/repositories/product.repository";
import { ActiveUser } from "src/domain/entities/active-user";

@Injectable({
    providedIn: 'root'
})
export class UsecaseFactory {
    getProductFactory=(productRepo:ProductRepository, activeUser:ActiveUser)=> new GetProductUsecase(productRepo, activeUser)

    createProductFactory=(productRepo:ProductRepository, activeUser:ActiveUser)=> new CreateProductUsecase(productRepo, activeUser)

    updateProductFactory=(productRepo:ProductRepository, activeUser:ActiveUser)=> new UpdateProductUsecase(productRepo, activeUser)

    generateProductCodeFactory=(productRepo:ProductRepository, activeUser:ActiveUser)=> new GenerateProductCodeUsecase(productRepo, activeUser)
}
