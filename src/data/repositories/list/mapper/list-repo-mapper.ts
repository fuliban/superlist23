import { Injectable } from "@angular/core";
import { Mapper } from "src/base/utils/mapper";
import { ListModel } from "src/domain/models/list-model";
import { ListEntity } from "../entities/list-entity";


@Injectable({
  providedIn: 'root'
})

export class ListRepoMapper implements Mapper<ListEntity,ListModel> {
    mapFrom(param: ListEntity): ListModel {
        return {
            name:param.name,
            useruid:param.useruid,
            sectionsName:param.sectionsName
        }
    }
    mapTo(param: ListModel): ListEntity {
        return {
            name:param.name,
            useruid:param.useruid,
            sectionsName:param.sectionsName
        }
    }
}


/*

  firebaseSectionConverter= {
    fromFireBase: (firebaseUser:DocumentData, id:string): Section => {
      return <Section> {name:firebaseUser['name'],order:firebaseUser['order'],id:id} ;
    },
    toFirebase: (section:Section): DocumentData => {
      return <DocumentData> {
        'name':section.name,
        'order':section.order,
      } ;
    }
  }
*/