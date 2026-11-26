import { ItemModel } from "src/domain/models/item-model";
import { ListModel } from "src/domain/models/list-model";
import { SectionModel } from "src/domain/models/section-model";
import { UserModel } from "src/domain/models/user-model";
import { Presenter } from "./presenter";
import { Injectable } from "@angular/core";
import { TranslateService } from "src/app/services/translate.service";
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

    private isListViewMode: boolean
	private isSettingsMode: boolean
	
    translator:TranslatorFactory

    constructor(private presenter:Presenter,
        private translater:TranslateService
        ) {
        presenter.user.subscribe(user=>this.user=user)
        presenter.list.subscribe(list=>this.list=list)
        presenter.sections.subscribe(sections=>this.sections=sections)
        presenter.itemsInList.subscribe(items=>this.itemsInList=items)
        presenter.itemsNotInList.subscribe(items=>this.itemsNotInList=items)
        
        presenter.itemsRecentlyPurchased.subscribe(items=>{                        
            this.itemsRecentlyPurchased=items
        }
        )
        this.isListViewMode=true;
	    this.isSettingsMode=false;
	    translater.setSpanish()

        this.translator=new SpanishFactory()
    }

    public setListMode() {
        this.isListViewMode=true
        this.isSettingsMode=false
    }
    public setBuyMode() {
        this.isListViewMode=false
        this.isSettingsMode=false
    }
    
    public getLanguage() {return this.translater.getLanguage()}

    public setSettingsMode() {this.isSettingsMode=true}
    public alternateSettingsMode() {this.isSettingsMode=!this.isSettingsMode}
    public getIsSettingsMode() {return this.isSettingsMode}
    public getIsListViewMode() {return this.isListViewMode}

    public alternateLanguage() {
        if (this.translator.getLanguageCode()=="ES") {
            this.translator= new EnglishFactory()
        }
        else {
            this.translator= new SpanishFactory()
        }

        if (this.translater.isEnglish()) {  //todo quitar translater
            this.translater.setSpanish()
         } 
         else {
            this.translater.setEnglish();
         } 
    }
}
