
import { Observable } from "rxjs";
import { UserEntity } from "src/data/repositories/user/entities/user-entity";

export abstract class LoginProvider {
    abstract onSignIn():Observable<UserEntity>

    abstract signOut():Promise<void>
}
