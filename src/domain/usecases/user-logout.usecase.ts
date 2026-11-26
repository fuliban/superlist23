import { Observable, of } from "rxjs";
import { UseCase } from "../base/use-case";
import { ActiveUser } from "../entities/active-user";
import { ActiveList } from "../entities/active-list";
import { ActiveSections } from "../entities/active-sections";
import { ItemsInActiveList } from "../entities/items-in-active-list";
import { ItemsNotInActiveList } from "../entities/items-not-in-active-list";
import { ItemsRecentlyPurchased } from "../entities/items-recently-purchased";
import { UserModel } from "../models/user-model";
import { ListModel } from "../models/list-model";

// Clears the session state. The caller must first unsubscribe from UserLogin
// so no Firestore listener is left open after signing out.
export class UserLogoutUsecase implements UseCase<void, boolean> {
    constructor(
        private activeUser:ActiveUser,
        private activeList:ActiveList,
        private activeSections:ActiveSections,
        private itemsInActiveList:ItemsInActiveList,
        private itemsNotInActiveList:ItemsNotInActiveList,
        private itemsRecentlyPurchased:ItemsRecentlyPurchased
    ) {
    }

    execute(): Observable<boolean> {
        this.itemsInActiveList.setItemsInActiveList([]);
        this.itemsNotInActiveList.setItemsNotInActiveList([]);
        this.itemsRecentlyPurchased.setItemsRecentlyPurchased([]);
        this.activeSections.setSections([]);
        this.activeList.setList(<ListModel>{});
        this.activeUser.setUser(<UserModel>{});
        return of(true);
    }
}
