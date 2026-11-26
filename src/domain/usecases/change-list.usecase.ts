import { Observable } from "rxjs";
import { UseCase } from "../base/use-case";
import { AppService } from "../app.service";
import { ListRepository } from "../repositories/list.repository";
import { ActiveUser } from "../entities/active-user";
import { ActiveList } from "../entities/active-list";
import { ActiveSections } from "../entities/active-sections";
import { ItemsInActiveList } from "../entities/items-in-active-list";
import { ItemsNotInActiveList } from "../entities/items-not-in-active-list";
import { ItemsRecentlyPurchased } from "../entities/items-recently-purchased";

// How long a purchased item stays in the "recently purchased" list.
export const RECENTLY_PURCHASED_MINUTES=30;

export class ChangeListUsecase implements UseCase<{listname:string}, string> {
    constructor(
        private appService:AppService,
        private listRepo:ListRepository,
        private activeUser:ActiveUser,
        private activeList:ActiveList,
        private activeSections:ActiveSections,
        private itemsInActiveList:ItemsInActiveList,
        private itemsNotInActiveList:ItemsNotInActiveList,
        private itemsRecentlyPurchased:ItemsRecentlyPurchased
    ) {

    }

    execute(params: { listname: string; }): Observable<string> {
        return new Observable(observer=> {            
            
            this.listRepo.getSections({useruid:this.activeUser.getUser().id,listname:params.listname}).subscribe((sections)=>{                
                this.activeSections.setSections(sections);

                this.activeList.setList({
                    name: params.listname,
                    useruid: this.activeUser.getUser().id,
                    sectionsName: sections.map(x=>x.listName)
                })
            }
            )

            //this.appService.itemsInActiveList=[{useruid:'',listName:'main',product:<ProductModel>{description:'favedefuca',sectionName:'Charcuteria',useruid:'',uid:'',code:'',photo:''},quantity:1,order:0}]
            this.listRepo.getItemsInList({useruid:this.activeUser.getUser().id,listname:params.listname}).subscribe(items=>{                                                                
                this.itemsInActiveList.setItemsInActiveList(items)

            })

            this.listRepo.getItemsNotInList({useruid:this.activeUser.getUser().id,listname:params.listname}).subscribe(items=>{                
                this.itemsNotInActiveList.setItemsNotInActiveList(items)
            })

            this.listRepo.getItemsRecentlyPurchased({useruid:this.activeUser.getUser().id,listname:params.listname,minutes:RECENTLY_PURCHASED_MINUTES}).subscribe(items=>{
                this.itemsRecentlyPurchased.setItemsRecentlyPurchased(items)
            })

            observer.next(params.listname) //todo llamar a observer.next cuando se hayan obtenido los datos de todos los repositorios

            return {unsubscribe(){}}
        })
    }
    
}
