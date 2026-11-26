import { Observable } from "rxjs";
import { UseCase } from "../base/use-case";
import { SectionModel } from "../models/section-model";
import { ListRepository } from "../repositories/list.repository";
import { ActiveUser } from "../entities/active-user";

// Saves the sections in the given order, renumbering them 10, 20, 30...
export class SaveSectionsOrderUsecase implements UseCase<{sections:SectionModel[]}, boolean> {
    constructor(
        private listRepo:ListRepository,
        private activeUser:ActiveUser
    ) {
    }

    execute(params: { sections: SectionModel[]; }): Observable<boolean> {
        const sections=params.sections.map((section,index)=>({...section, order:(index+1)*10}));
        return this.listRepo.saveSectionsOrder({useruid:this.activeUser.getUser().id, sections});
    }
}
