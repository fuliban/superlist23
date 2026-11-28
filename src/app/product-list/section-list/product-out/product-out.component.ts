import { ToastService } from 'src/app/toast/toast.service';
import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';



import { ItemModel } from 'src/domain/models/item-model';
import { AppService } from 'src/domain/app.service';
import { DataModuleService } from 'src/data/data.module.service';
import { ListRepository } from 'src/domain/repositories/list.repository';

import { ProductRepository } from 'src/domain/repositories/product.repository';
import { AuthInfrService } from 'src/infrastructure/auth-infr.service';
import { UserModel } from 'src/domain/models/user-model';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ActiveList } from 'src/domain/entities/active-list';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';



@Component({
    selector: 'app-product-out',
    templateUrl: './product-out.component.html',
    styleUrls: ['./product-out.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ProductOutComponent {
  @Input() item:ItemModel=<ItemModel> {};
  

  constructor(private toast:ToastService,     
    public presenter:AngularPresenter,    
    public dataModule: DataModuleService,
    private listRepository:ListRepository,
    private productRepository:ProductRepository,
    private activeUser:ActiveUser,  //todo ni activeuser ni activelist deberían estar aquí ¿o sí?
    private activeList:ActiveList
  ) {    
    
  }

  
  bExpanded:boolean=false;

  @Output() expandItemEvent = new EventEmitter<ItemModel>();
  
  @Input()
	set expandedItem(value:ItemModel) {
    if (value!==undefined && value.product!==undefined) {
      if ((value.product.description ?? '')!==(this.item.product.description ?? '')) {
        //Another product is expanded			
        this.bExpanded=false;
      }		  
    }
  }
  
  onProductClick(): void {		
		//Add to list    
    
    const usecase=this.dataModule.addProductToListFactory(this.listRepository,this.activeUser)
    
    usecase.execute({productid:this.item.product.uid,listname:this.activeList.getList().name}).subscribe(value=>{
      if (value) {
        this.toast.show(this.presenter.translator.getADDPROD())        
      }
      else {
        this.toast.show(this.presenter.translator.getERROR())  
      }
      
    })
	}

  onChangeFavourite(): void {    
    if (this.item.product) {      
      const usecase=this.dataModule.changeProductFavouriteFactory(this.productRepository)
      usecase.execute({item:this.item}).subscribe(value=>{                
        this.item.product.favourite=value;
      })
    }	        	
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
    console.log('this.bExpanded',this.bExpanded);
    
   } 

  expandItemIcon(): string {
		return this.bExpanded ? 'expand_less' : 'expand_more';
  }

  favIcon():string {
    if (this.item.product) {
      if (this.item.product.favourite) return 'favorite'
    }
    return 'favorite_border'
  }
  
  CSSisFav(): string {
    if (this.item.product) {
      if (this.item.product.favourite) return "isFav"       
    }
    return "notIsFav"
  }

  CSSisFavIcon(): string {
    if (this.item.product) {
      if (this.item.product.favourite) return "isFavIcon"      
    }
    return "notIsFavIcon"
  }
}

