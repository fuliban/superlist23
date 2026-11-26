
import { UserRepository } from "../repositories/user.repository";
import { UserModel } from "../models/user-model";

import { UseCase } from "../base/use-case";

import { Observable, Subscription } from "rxjs";

import { AppService } from "../app.service";
import { ListRepository } from "../repositories/list.repository";
import { ActiveUser } from "../entities/active-user";
import { ChangeListUsecase } from "./change-list.usecase";
import { ActiveSections } from "../entities/active-sections";
import { ActiveList } from "../entities/active-list";
import { ItemsInActiveList } from "../entities/items-in-active-list";
import { ItemsNotInActiveList } from "../entities/items-not-in-active-list";
import { ItemsRecentlyPurchased } from "../entities/items-recently-purchased";


export class UserLogin implements UseCase<{uid:string,email:string,photoURL:string,displayName:string},UserModel>   {
    constructor (
        private appService:AppService,
        private userRepo:UserRepository,
        private listRepo:ListRepository,
        private activeUser:ActiveUser,
        private activeList:ActiveList,
        private activeSections:ActiveSections,
        private itemsInActiveList:ItemsInActiveList,
        private itemsNotInActiveList:ItemsNotInActiveList,
        private itemsRecenltyPurchased:ItemsRecentlyPurchased
        ) {            
    }
    execute(params: { uid: string; email: string; photoURL: string; displayName: string; }): Observable<UserModel> {        
            
        

        return new Observable<UserModel>((observer)=>  {
            // Unsubscribing from the login closes the active list and all its Firestore listeners.
            const subscriptions=new Subscription();

            if (params.email) {
                subscriptions.add(this.userRepo.createUser(params).subscribe(userModel=>{

                    if (userModel && this.activeUser) {
                        this.activeUser.setUser(<UserModel>userModel);
                    }

                    const changelistusecase=new ChangeListUsecase(this.appService,this.listRepo,this.activeUser,this.activeList,this.activeSections,this.itemsInActiveList,this.itemsNotInActiveList,this.itemsRecenltyPurchased);
                    subscriptions.add(changelistusecase.execute({listname:'main'}).subscribe(value=>{
                        observer.next(userModel);
                    }))

                }))
            }

            return ()=>subscriptions.unsubscribe()
        })
        
    }
    
}
