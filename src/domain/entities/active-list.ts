import { Injectable } from "@angular/core";
import { ListModel } from "../models/list-model";
import { Subject } from "rxjs";

@Injectable ({
    providedIn: 'root'
  })

export class ActiveList {
    private list:ListModel=<ListModel>{};
    public listSubject:Subject<ListModel>= new Subject();

    constructor() {
        this.list=<ListModel>{}
    }

    public setList(list:ListModel) {
        this.list=list;
        this.listSubject.next(list)
    }
    public getList():ListModel {
        return this.list;
    }
}

