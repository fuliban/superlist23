import { HistoricModel } from "src/domain/models/historic-model"
import { HistoricEntity } from "../entities/historic-entity"
import { Injectable } from "@angular/core"


@Injectable({
    providedIn: 'root'
})

export class HistoricRepoMapper {
    mapFrom(param: HistoricEntity): HistoricModel {
        return {
            productid:param.productId,
            productcode:param.productCode,
            userid:param.userid,
            date:param.date
        }
    }
    mapTo(param: HistoricModel): HistoricEntity {
        return {
            productId:param.productid,            
            userid: param.userid,
            date: param.date,
            productCode:param.productcode
        }
    }
}
