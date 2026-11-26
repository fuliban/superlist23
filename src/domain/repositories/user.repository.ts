import { UserModel } from "../models/user-model";
import { Observable } from "rxjs";

export abstract class UserRepository {
    abstract createUser(params: {uid:string,email:string,photoURL:string,displayName:string}):Observable<UserModel>
}
