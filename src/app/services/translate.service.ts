import { Injectable } from '@angular/core';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Injectable({
  providedIn: 'root'
})

export class TranslateService {  
  private language:string="ES"
  constructor(    
  ) {     
    
  }

  public getLanguage() {return this.language}

  public setSpanish() {this.language="ES"}
  public setEnglish() {this.language="EN"}

  public isSpanish() {return this.language==="ES"}
  public isEnglish() {return this.language==="EN"}


}
