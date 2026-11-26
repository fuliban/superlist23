import { Subject } from "rxjs";
import { SectionModel } from "../models/section-model";
import { Injectable } from "@angular/core";

@Injectable ({
    providedIn: 'root'
  })
  
  export class ActiveSections {
    private sections:SectionModel[];
    public sectionsSubject:Subject<SectionModel[]>= new Subject;

    constructor() {
        this.sections=[];
    }

    public setSections(sections:SectionModel[]) {
        this.sections=sections;
        this.sectionsSubject.next(sections);
    }

    public getSections():SectionModel[] {
        return this.sections;
    }

}


