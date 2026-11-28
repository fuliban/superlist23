import { ItemModel } from "src/domain/models/item-model";
import { ListModel } from "src/domain/models/list-model";
import { SectionModel } from "src/domain/models/section-model";
import { UserModel } from "src/domain/models/user-model";
import { Presenter } from "./presenter";
import { Injectable } from "@angular/core";
import { TranslatorFactory } from "../translator/translator-factory";
import { SpanishFactory } from "../translator/spanish-factory";
import { EnglishFactory } from "../translator/english-factory";

@Injectable({
    providedIn:'root'
})

export class AngularPresenter {
    user:UserModel=<UserModel>{}     //todo debería ser un userEntity no un userModel
    list:ListModel=<ListModel>{} //todo debería ser un listEntity no un listModel
    sections:SectionModel[]=[]
    itemsInList:ItemModel[]=[]
    itemsNotInList:ItemModel[]=[];
    itemsRecentlyPurchased:ItemModel[]=[]

    // true: list mode (plan what to buy) ; false: buy mode (at the shop).
    private isListViewMode: boolean

    translator:TranslatorFactory

    constructor(private presenter:Presenter) {
        presenter.user.subscribe(user=>this.user=user)
        presenter.list.subscribe(list=>this.list=list)
        presenter.sections.subscribe(sections=>this.sections=sections)
        presenter.itemsInList.subscribe(items=>this.itemsInList=items)
        presenter.itemsNotInList.subscribe(items=>this.itemsNotInList=items)
        presenter.itemsRecentlyPurchased.subscribe(items=>this.itemsRecentlyPurchased=items)

        this.isListViewMode=true;
        this.translator=new SpanishFactory()
    }

    public setListMode() {
        this.isListViewMode=true
    }
    public setBuyMode() {
        this.isListViewMode=false
    }
    public getIsListViewMode() {return this.isListViewMode}

    // "ES" or "EN"
    public getLanguage() {return this.translator.getLanguageCode()}

    public alternateLanguage() {
        this.translator=this.translator.getLanguageCode()=="ES" ? new EnglishFactory() : new SpanishFactory();
    }
}
