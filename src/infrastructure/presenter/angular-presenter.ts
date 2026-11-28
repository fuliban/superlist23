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
        this.translator=AngularPresenter.translatorFor(AngularPresenter.loadLanguage())
        this.updateDocumentLanguage()
    }

    // Keeps <html lang> in step with the language shown (screen readers, browser translation).
    private updateDocumentLanguage() {
        document.documentElement.lang=this.translator.getLanguageCode().toLowerCase()
    }

    // The chosen language is remembered per browser.
    static readonly LANGUAGE_KEY='superlist.language';

    private static translatorFor(code:string|null): TranslatorFactory {
        return code=="EN" ? new EnglishFactory() : new SpanishFactory();
    }

    // Storage can be unavailable (private mode, blocked site data): fall back to Spanish.
    private static loadLanguage(): string|null {
        try { return localStorage.getItem(AngularPresenter.LANGUAGE_KEY); } catch { return null; }
    }

    private static saveLanguage(code:string) {
        try { localStorage.setItem(AngularPresenter.LANGUAGE_KEY, code); } catch { }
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
        this.translator=AngularPresenter.translatorFor(this.translator.getLanguageCode()=="ES" ? "EN" : "ES");
        AngularPresenter.saveLanguage(this.translator.getLanguageCode());
        this.updateDocumentLanguage()
    }
}
