import { Component, Input, ChangeDetectionStrategy } from '@angular/core';


import { ItemModel } from 'src/domain/models/item-model';
import { ProductModel } from 'src/domain/models/product-model';

import { DataModuleService } from 'src/data/data.module.service';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Component({
    selector: 'app-product-box',
    templateUrl: './product-box.component.html',
    styleUrls: ['./product-box.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ProductBoxComponent {
  @Input() item: ItemModel=<ItemModel>{};

  constructor(
    public presenter:AngularPresenter,
    private dataService:DataModuleService,
    private listRepo:ListRepository,
    private historicRepo:HistoricRepository    
  ) {      
  }

	imgProduct(prod: ProductModel): string {
		if (!prod.photo || prod.photo=='') 
			return '';
		else
			return prod.photo;		
  }
  
  onItemClick(item:ItemModel){  
    const usecase=this.dataService.purchaseProductFactory(this.listRepo,this.historicRepo)
    usecase.execute({item:this.item}).subscribe(value=>{            
    })    
  }  
}
