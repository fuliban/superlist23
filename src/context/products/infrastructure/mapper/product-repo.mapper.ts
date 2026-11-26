import { Injectable } from "@angular/core";
import { Mapper } from "src/base/utils/mapper";

import { ProductModel } from "../../domain/models/product-model";
import { ProductEntity } from "../entities/product-entity";


@Injectable({
    providedIn: 'root'
})

export class ProductRepoMapper implements Mapper<ProductEntity,ProductModel> {
    mapFrom(param: ProductEntity): ProductModel {
        return <ProductModel>{
            uid: param.id,
            code:param.code,
            description:param.desc,
            photo:param.urlImg,
            useruid:param.userid,
            sectionName:param.section,
            favourite:param.favourite
        }
    }
    mapTo(param: ProductModel): ProductEntity {
        return <ProductEntity> {
            id: param.uid,
	        code: param.code,
	        desc: param.description,
	        userid:param.useruid,
	        section: param.sectionName,
	        favourite: param.favourite,
	        urlImg: param.photo
        }
    }
    
}





