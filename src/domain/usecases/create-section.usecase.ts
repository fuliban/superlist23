import { map, Observable, of } from "rxjs";
import { UseCase } from "../base/use-case";
import { ActiveUser } from "../entities/active-user";
import { ActiveSections } from "../entities/active-sections";
import { ListRepository } from "../repositories/list.repository";
import { SectionModel } from "../models/section-model";
import { normalizeSectionName } from "../models/section-name";

export type SectionSaveResult = 'saved' | 'empty' | 'exists' | 'unchanged' | 'error';

// Creates a section at the end of the list (highest order + 10).
export class CreateSectionUsecase implements UseCase<{name:string}, SectionSaveResult> {
    constructor(
        private listRepo:ListRepository,
        private activeUser:ActiveUser,
        private activeSections:ActiveSections
    ) {
    }

    execute(params: { name: string; }): Observable<SectionSaveResult> {
        const name=normalizeSectionName(params.name).trim();
        if (!name) return of('empty');

        const sections=this.activeSections.getSections();
        if (sections.some(section=>section.name===name)) return of('exists');

        const order=Math.max(0, ...sections.map(section=>section.order ?? 0))+10;
        const useruid=this.activeUser.getUser().id;
        const section:SectionModel={name, order, useruid, listName:''};

        return this.listRepo.createSection({useruid, section}).pipe(
            map(created=>created ? 'saved' : 'error')
        );
    }
}
