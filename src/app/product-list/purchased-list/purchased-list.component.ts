import { Component } from '@angular/core';
import { CheckboxControlValueAccessor, CheckboxRequiredValidator } from '@angular/forms';
import { AddProductToBuyListService } from 'src/app/aplication/add-product-to-buy-list.service';
import { ProductPurchasedService } from 'src/app/aplication/product-purchased.service';
import { Product } from 'src/app/models/product.model';
import { User } from 'src/app/models/user.model';

import { AuthService } from 'src/app/services/auth.service';
import { ProductService } from 'src/app/services/product.service';
import { TranslateService } from 'src/app/services/translate.service';
import { ItemModel } from 'src/domain/models/item-model';
import { UserModel } from 'src/domain/models/user-model';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Component({
    selector: 'app-purchased-list',
    templateUrl: './purchased-list.component.html',
    styleUrls: ['./purchased-list.component.css'],
    standalone: false
})
export class PurchasedListComponent {
  //purchasedProducts: Product[]=<Product[]>[];
  

  constructor(  
    private productService:ProductService,  
    private productPurchasedService:ProductPurchasedService,
    private addProductToBuyListService:AddProductToBuyListService,
    public presenter:AngularPresenter,
    private authService:AuthService
  ) { 

  }

  ngOnInit(): void {  
    /*  
    this.authService.userModel.subscribe(user=> {      
      
      this.productService.getPurchasedList(user).subscribe(data => {
        this.purchasedProducts = data;
  
        if (data && data.length!=0) {
          //remove products not recently purchased (30 minutes)
          data.forEach(prod=> {        
            if (prod.lastBuy) {                         
              var time = ((new Date()).valueOf() - prod.lastBuy.valueOf())/60000;
              
              if (time>30) {            
                //todo this.productService.removeProductFromLists(prod,user);
              }
            }
          })
        }        
      });
      
    })
    */
  }

  productsSortedByLastBuy(item:ItemModel[]) {
		return item?.sort((a, b) =>{
      if (!a.product.lastBuy) return 1;
      if (!b.product.lastBuy) return -1;        
      return (a.product.lastBuy > b.product.lastBuy ? -1 : a.product.lastBuy === b.product.lastBuy ? 0 : 1)
    });
  } 
 
  isPurchased(item: ItemModel): boolean {				
    /*todo
    if (!item.product) {
      return false;
    }
    else
    {
      if (item.product.status=='C') return true; else return false;
    }
    */
   return true
  }

  onBuy(item:ItemModel, e:Event){  
    /*todo 
    if (e!==null && e.target!==null) {
      if ((e.target as HTMLInputElement).checked) {       
        this.productPurchasedService.usecaseProductPurchased(this.currentUser,oProd);			
      } else {
        this.addProductToBuyListService.usecaseAddProductToBuyList(this.currentUser,oProd);
      }   
    }    
    */
  }
}
