import { Component,ElementRef,ViewChild } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';


import { TranslateService } from '../services/translate.service'; //todo implementar en otro sitio ¿presenter? ¿decorator?


import { AuthInfrService } from 'src/infrastructure/auth-infr.service';

import { ProductRepository } from 'src/context/products/domain/repositories/product.repository';

import { ProductModel } from 'src/context/products/domain/models/product-model';
import { UserModel } from 'src/domain/models/user-model';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';




declare var M: any;

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent {
  @ViewChild("sectionSelector") sectionSelector: ElementRef=<ElementRef>{};

  public productInEdition: ProductModel=<ProductModel>{};
  activeUser:UserModel=<UserModel>{};

  bEditMode: boolean=false;	
	sections: string[]=[];


	constructor(private route: ActivatedRoute,  
              private location: Location,
              public presenter:AngularPresenter,
              private authInfrService:AuthInfrService,
              private productRepo:ProductRepository
  ) {    
    this.productInEdition=<ProductModel>{}
  }


	ngOnInit() {      
    const productcode = this.route.snapshot.paramMap.get('productCode');

    this.authInfrService.authInfrActiveUser.subscribe(user=> {
      console.log('pdet',user,productcode);
      
      this.activeUser=user

      this.productRepo.getProductByCode({productCode:productcode || '',userid:this.activeUser.id} ).subscribe(product=>{
        console.log('pd-ngoninit',product);
        
        this.productInEdition=product
        
      })
    }
    )

    /*     
		this.authService.userModel.subscribe(user=>{
			this.currentUser=user;
			this.getProduct();
		
			this.productService.getSectionsName(user).subscribe(data => {				        
				this.sections = data;			
			});
    
		}) 				
    */
	}
	
	ngAfterViewInit() {		    
		var instance = M.Dropdown.init(this.sectionSelector.nativeElement, '');
		console.log(this.sectionSelector.nativeElement.innerHTML);    
	}

  async save() {        
    /*todo      
      if (!this.productInEdition.code || this.productInEdition.code=='')
      {
        M.toast({html: `${this.translateService.translate('PROWOUTC')}`});
      }
      else {
          if (this.bEditMode==true) {
              console.log('save.Start '+this.productInEdition.code);                                                              
              await this.productService.updateProduct(this.product,this.activeUser);
              M.toast({html: `${this.translateService.translate('UPDPROD')}`});
          }
          else {
              console.log('adding '+this.productInEdition.code);
              this.productService.createProduct(this.productInEdition,this.activeUser);
              M.toast({html: `${this.translateService.translate('CREPROD')}`});		
          }
      }
      */             
  }

  getProduct() {
    /*
    const code = this.route.snapshot.paramMap.get('productCode');
    console.log('getProduct.init code:'+code);
    
    if (!code) {      
      this.bEditMode=false;
      
      //CREATE NEW PRODUCT
      const section = this.route.snapshot.paramMap.get('section');
      console.log('seccion ' + section);
      var p:Product = {code:'', desc:'', section:section ||'', id:'', status:''};    
                      
      this.product=p;        
    }
    else {
      //EDIT PRODUCT
      console.log('edit code:'+code);      
      
      this.productService.userProductByCode(this.activeUser,code).subscribe(
        {
          next: prod => {
            if (!prod) {
                console.log('getProduct: cant find product');                    
            }
            else {                    
              console.log('getProduct.edit '+prod.code + ' id '+prod.id);
              this.product= prod;          
              this.bEditMode=true;
            }
          },
          error: err => console.log('getProduct:'+err)  
        }
      );
    }
    */
  }
  
  
	async onDescChange(value:string) {
    
		if (this.bEditMode==false) {
			var res=value.split(' ');
			var stCode:string;
			if (res[1]) {
				stCode=res[0].slice(0,3)+res[1].slice(0,3);
			}
			else {
				stCode=(res[0].slice(0,6));			
			}
			
			var stNewCode:string=stCode.toUpperCase()+'01';
			
			this.productInEdition.code=await this.freeCode(stNewCode);			
		}
	}

  
	async freeCode(stCode:string):Promise <string> {
    /* todo
    let prod=await this.productService.userProductByCodePromise(this.activeUser,stCode);
        

    if (!prod || prod==undefined) {
      console.log('code doent exist');
      return stCode;
    }
    else {   

      console.log('code exist '+prod.code + ' id'+prod.id);
                       
      this.productInEdition.code='';
      
      var stNewCode:string;
      var iIndex:number;
      var stIndex:string;
                
      iIndex=parseInt(stCode.slice(stCode.length-2,stCode.length))+1;					
      stIndex=('00'+iIndex.toString());
      stIndex=stIndex.slice(stIndex.length-2,stIndex.length);										

      stNewCode=stCode.slice(0,stCode.length-2)+stIndex;

      console.log(`freecode ${stNewCode}`);
      return await this.freeCode(stNewCode);
           
    }
    */
    /*
		this.productService.userProductByCode(this.currentUser,stCode).subscribe(
      {
        next:(prod)=>{
          if (!prod) {
            console.log('code doent exist');
            this.product.code=stCode;            
        }
        else {                    
          console.log('code exist '+prod.code + ' id'+prod.id);

          this.product.code='';
          
          var stNewCode:string;
          var iIndex:number;
          var stIndex:string;
                    
          iIndex=parseInt(stCode.slice(stCode.length-2,stCode.length))+1;					
          stIndex=('00'+iIndex.toString());
          stIndex=stIndex.slice(stIndex.length-2,stIndex.length);										

          stNewCode=stCode.slice(0,stCode.length-2)+stIndex;
  
          this.freeCode(stNewCode);
        }
        },
        error: (err)=>{console.log('onDescChange:'+err)}
      }
    )*/

    return Promise.resolve('sssss')
	}

	onChangeFavourite(oProduct:ProductModel): void {
    var bMark: boolean;
    if (oProduct.favourite) {
        bMark=false;
    } else {
        bMark=true;        
    }
    oProduct.favourite=bMark;		
  }

  goBack(): void {				
    this.location.back();
  }

	imgProduct(prod: ProductModel): string {
		if (!prod || !prod.photo || prod.photo=='') 
			return '';
		else
			return prod.photo;		
	}

	favColor(prod:ProductModel): string {
		if (prod && prod.favourite) return '#d50000 red-text text-accent-4'; else return 'grey-text';
  }
  
	setSection(stText:string) {
		console.log(stText);
		if (this.productInEdition) this.productInEdition.sectionName=stText;
	}  
}
