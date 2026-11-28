import { Observable } from "rxjs";
import { UserEntity } from "src/data/repositories/user/entities/user-entity";

export abstract class LoginProvider {
    // Emits the auth state: first the restored session (or an empty entity when signed out),
    // then every change. Unsubscribing stops listening.
    abstract onSignIn():Observable<UserEntity>

    // Opens the provider's sign-in flow; onSignIn() emits the user once it succeeds.
    abstract signIn():Promise<void>

    abstract signOut():Promise<void>
}
