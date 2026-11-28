import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

import { SectionModel } from 'src/domain/models/section-model';
import { ItemModel } from 'src/domain/models/item-model';

import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Component({
    selector: 'app-section-box',
    templateUrl: './section-box.component.html',
    styleUrls: ['./section-box.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})

export class SectionBoxComponent {
  @Input() sectionModel:SectionModel=<SectionModel>{};

  sectionFilter=(items:ItemModel[]):ItemModel[]=>items.filter(item=>item.product.sectionName==this.sectionModel.name);

  constructor(
    public presenter:AngularPresenter
  ) { 
  }

}
