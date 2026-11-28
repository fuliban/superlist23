import { map, Observable, of } from "rxjs";
import { UseCase } from "../base/use-case";
import { ActiveUser } from "../entities/active-user";
import { ActiveSections } from "../entities/active-sections";
import { ListRepository } from "../repositories/list.repository";
import { normalizeSectionName } from "../models/section-name";
import { SectionSaveResult } from "./create-section.usecase";

// Renames a section; its products move to the new name (products store their section by name).
export class RenameSectionUsecase implements UseCase<{oldName:string, newName:string}, SectionSaveResult> {
    constructor(
        private listRepo:ListRepository,
        private activeUser:ActiveUser,
        private activeSections:ActiveSections
    ) {
    }

    execute(params: { oldName: string; newName: string; }): Observable<SectionSaveResult> {
        const newName=normalizeSectionName(params.newName).trim();
        if (!newName) return of('empty');
        if (newName===params.oldName) return of('unchanged');
        if (this.activeSections.getSections().some(section=>section.name===newName)) return of('exists');

        return this.listRepo.renameSection({useruid:this.activeUser.getUser().id, oldName:params.oldName, newName}).pipe(
            map(renamed=>renamed ? 'saved' : 'error')
        );
    }
}
