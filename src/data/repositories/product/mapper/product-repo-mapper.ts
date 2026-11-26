import { Mapper } from "src/base/utils/mapper";
import { ProductEntity } from "../entities/product-entity";
import { ProductModel } from "src/domain/models/product-model";
import { Injectable } from "@angular/core";


@Injectable({
    providedIn: 'root'
})

export class ProductRepoMapper implements Mapper<ProductEntity,ProductModel> {
    mapFrom(param: ProductEntity): ProductModel {
        return {
            uid: param.id,
            code:param.code,
            description:param.desc,
            photo:param.urlImg || '',
            useruid:param.userid,
            sectionName:param.section || '',
            lastBuy:param.lastBuy,
            favourite:param.favourite || false
        }

    }
    mapTo(param: ProductModel) {
        return {
            id: param.uid,
	        code: param.code,
	        desc: param.description,
            userid:param.useruid,
	        section: param.sectionName,            
	        lastBuy:param.lastBuy,
	        favourite: param.favourite,
	        urlImg: param.photo
        }
    }    
}
