import { UserModel } from "src/domain/models/user-model";
import { Mapper } from "src/base/utils/mapper";
import { UserEntity } from "../entities/user-entity";
import { Injectable } from "@angular/core";


@Injectable({
    providedIn: 'root'
})


export class UserRepoMapper implements Mapper<UserEntity,UserModel> {
    mapFrom(param: UserEntity): UserModel {
        return {
            id: param.uid,
            email:param.email,
            photo: param.photoURL || '',
            name: param.displayName || ''
        }
    }
    mapTo(param: UserModel): UserEntity {
        return {
            uid: param.id,
            email:param.email,
            photoURL: param.photo,
            displayName: param.name            
        }
    }
}
