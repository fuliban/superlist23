import { Component,Input,Output,EventEmitter } from '@angular/core';

import { TranslateService } from 'src/app/services/translate.service';
import { ProductService } from 'src/app/services/product.service';


import { ProductModel } from 'src/domain/models/product-model';
import { ItemModel } from 'src/domain/models/item-model';
import { RemoveProductFromListUsecase } from 'src/domain/usecases/remove-product-from-list.usecase';
import { DataModuleService } from 'src/data/data.module.service';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { UpperCasePipe } from '@angular/common';
import { ProductRepository } from 'src/domain/repositories/product.repository';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

declare var M:any;

@Component({
    selector: 'app-product-in',
    templateUrl: './product-in.component.html',
    styleUrls: ['./product-in.component.css'],
    standalone: false
})
export class ProductInComponent {
  @Input() item:ItemModel=<ItemModel>{};


  bExpanded:boolean=false;

  @Output() expandItemEvent = new EventEmitter<ItemModel>();

  @Input()
	set expandedItem(value:ItemModel) {    
    if (value !== undefined && value.product !== undefined) {
      if ((value.product.description ?? '') !==(this.item.product.description ?? '')) {
        //Another product is expanded			
        this.bExpanded=false;
      }		
      if ((value.product.description ?? '') ===(this.item.product.description ?? '')) {
        //This product is expanded (in case is reloaded)	
        this.bExpanded=true;
      }	  
    }
	}

  constructor(      
    public presenter: AngularPresenter,    
    private dataService:DataModuleService,
    private listRepo:ListRepository,
    private productRepo:ProductRepository
  ) {
    
   }


  onChangeFavourite(oProduct:ProductModel): void {
    if (this.item.product) {      
      const usecase=this.dataService.changeProductFavouriteFactory(this.productRepo)
      usecase.execute({item:this.item}).subscribe(value=>{                
        this.item.product.favourite=value;
      })
    }	        
  }

  onProductRemove(item:ItemModel) {
    const ucasecase=this.dataService.removeProductFromListFactory(this.listRepo)
    ucasecase.execute({item}).subscribe(value=> {
      if (value) {
        
      }
      else {
        M.toast({html: `${this.presenter.translator.getERROR()}`})
      }
    }
    )    
	}

	onExpandItem() {        
		if (this.item) {
      
			if (this.bExpanded) {
        this.bExpanded=false;
        this.expandItemEvent.emit(<ItemModel>{});                
			}
			else {
        this.bExpanded=true;        
				this.expandItemEvent.emit(this.item);  
			}
		}
   }

  increaseQuantity() {
    const usecase=this.dataService.increaseQuantityFactory(this.listRepo)
    usecase.execute({item:this.item}).subscribe(value=>{
      if (value) {

      } 
      else {
        M.toast({html: `${this.presenter.translator.getERROR()}`})
      }
    })    
  }  

  decreaseQuantity() {
    const usecase=this.dataService.decreaseQuantityFactory(this.listRepo)
    usecase.execute({item:this.item}).subscribe(value=>{
      if (value) {

      } 
      else {
        M.toast({html: `${this.presenter.translator.getERROR()}`})
      }
    })
  }
   
  expandProductIcon(): string {
      if (this.expandedItem) return 'expand_less'; else return 'expand_more';
  }

  favIcon(): string {
    //todo if (this.product && this.product.favourite) return 'favorite'
    return '';
  }        

}
