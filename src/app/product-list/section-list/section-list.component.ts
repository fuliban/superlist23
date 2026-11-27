import { Component, Input, Output, EventEmitter } from '@angular/core';

import { Product } from 'src/app/models/product.model';

import { Router } from '@angular/router';

import { TranslateService } from 'src/app/services/translate.service';

import { SectionModel } from 'src/domain/models/section-model';
import { ItemModel } from 'src/domain/models/item-model';

import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

@Component({
    selector: 'app-section-list',
    templateUrl: './section-list.component.html',
    styleUrls: ['./section-list.component.css'],
    standalone: false
})
export class SectionListComponent {
	@Input() sectionModel: SectionModel=<SectionModel>{};

	isExpandedFav:boolean=false;
	isExpandedAll: boolean=false;
	expandedItem:ItemModel=<ItemModel>{};


	@Input()
	set expandedSection(value:SectionModel) {
		if (value!==null && value.name!==this.sectionModel.name) {
			//Another section is expanded
			this.isExpandedFav=false;
			this.isExpandedAll=false;
			this.expandedItem=<ItemModel>{}
    	};		
	}


	@Output() expandSectionEvent = new EventEmitter<SectionModel>();

	sectionItems=(items:ItemModel[]):ItemModel[]=>items.filter(item=>item.product.sectionName==this.sectionModel.name);
	favItems=(items:ItemModel[]):ItemModel[]=>items.filter(item=>item.product.favourite);
	noFavItems=(items:ItemModel[]):ItemModel[]=>items.filter(item=>!item.product.favourite);


	constructor(				
		private router:Router,
		public presenter:AngularPresenter,
	) {		
		
	}
	

	onSectionExpandFav(): void {
		if (this.sectionModel) {
			if (this.isExpandedFav) {                														
				this.isExpandedFav=false;	
				this.isExpandedAll=false;

				this.expandSectionEvent.emit(<SectionModel>{});
			}
			else {              						
				this.isExpandedFav=true;
				if (this.favItems(this.presenter.itemsNotInList).length==0) this.isExpandedAll=true;

				this.expandSectionEvent.emit(this.sectionModel);
			}   
			
			this.expandedItem=<ItemModel>{};
		}
	} 	

	onSectionExpandAll(): void {
		if (this.sectionModel && this.presenter.itemsInList && this.presenter.itemsInList.length >0) {  
			if (this.isExpandedAll) {				
				this.isExpandedAll=false;				
			}
			else {				
				this.isExpandedAll=true;				
			}
		} 
		else{
			alert(this.presenter.translator.getNOMOREPROD());
		}

		this.expandedItem=<ItemModel>{};
	}

/*
	productsSortedByOrderAndStatus(prod:Product[]) {
		return prod?.sort((a, b) => a['order'] < b['order'] ? -1 : a['order'] === b['order'] ? (a['status'] > b['status'] ? -1 : a['status'] === b['status'] ? 0 : 1) : 1);		
	}
*/
/*
	productsSortedByStatus(prod:Product[]) {
		return prod?.sort((a, b) => (a['status'] || '') > (b['status']  || '') ? 1 : a['status'] === b['status'] ? 0 : -1);
	}

	productsSortedByDesc(prod:Product[]) {
		return prod?.sort((a, b) => a['desc'] > b['desc'] ? 1 : a['desc'] === b['desc'] ? 0 : -1);
  	}  
*/
  	//CSS

	expandAllSectionCaption(): string {
		if (this.isExpandedAll) return this.presenter.translator.getONLYFAV(); else return this.presenter.translator.getMOREPRODUCTS();
	}

	expandAllSectionIcon(): string {
		if (this.isExpandedAll) return 'expand_less'; else return 'expand_more';
	}

	productListStatusIcon(oProd:Product): string {
		if (oProd) {
			if (oProd.status=='P') {
				return 'add_circle_outline'
			}
			else {		
				if (this.isExpandedFav) {
				if (oProd.favourite) return 'favorite'; else return 'favorite_border';		
				}        
			}
		}
		return '';
	}

	expandSectionIcon(): string {
		if (this.isExpandedFav) return 'expand_less'; else return 'expand_more';
	}
  

	sectionExpanded():boolean {
		return this.isExpandedFav
	}

	onItemExpanded($event: ItemModel) {		
		this.expandedItem=$event;
	}

	onCreateProduct(): void {
        this.router.navigate(['/createProduct/'+this.sectionModel.name ]);        
	}
}

