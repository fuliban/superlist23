import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import { firstValueFrom, Observable, Subject } from 'rxjs';
import { UserEntity } from 'src/data/repositories/user/entities/user-entity';
import { LoginProvider } from './base/login-provider';
import { AuthGuard } from './auth.guard';

class ControlledLoginProvider extends LoginProvider {
    authState = new Subject<UserEntity>();
    onSignIn(): Observable<UserEntity> { return this.authState; }
    signIn(): Promise<void> { return Promise.resolve(); }
    signOut(): Promise<void> { return Promise.resolve(); }
}

describe('AuthGuard', () => {
    let guard: AuthGuard;
    let loginProvider: ControlledLoginProvider;
    let router: Router;

    beforeEach(() => {
        loginProvider = new ControlledLoginProvider();
        TestBed.configureTestingModule({
            providers: [provideRouter([]), { provide: LoginProvider, useValue: loginProvider }]
        });
        guard = TestBed.inject(AuthGuard);
        router = TestBed.inject(Router);
    });

    it('lets a signed-in user through', async () => {
        const result = firstValueFrom(guard.canActivate());
        loginProvider.authState.next(<UserEntity>{ uid: 'u1', email: 'someone@example.com' });
        expect(await result).toBe(true);
    });

    it('redirects home when nobody is signed in', async () => {
        const result = firstValueFrom(guard.canActivate());
        loginProvider.authState.next(<UserEntity>{});
        const redirect = await result;
        expect(redirect instanceof UrlTree).toBe(true);
        expect(router.serializeUrl(redirect as UrlTree)).toBe('/');
    });

    it('waits for the restored auth state before deciding', () => {
        let decided = false;
        guard.canActivate().subscribe(() => decided = true);
        expect(decided).toBe(false);
        loginProvider.authState.next(<UserEntity>{ uid: 'u1', email: 'someone@example.com' });
        expect(decided).toBe(true);
    });
});
