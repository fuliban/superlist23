import { Component, ChangeDetectionStrategy } from '@angular/core';

import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

import { SectionModel } from 'src/domain/models/section-model';


@Component({
    selector: 'app-product-list',
    templateUrl: './product-list.component.html',
    styleUrls: ['./product-list.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})

export class ProductListComponent {	
	expandedSection:SectionModel=<SectionModel>{};

	bLoadDatabase:boolean=false;

  constructor (
	public presenter:AngularPresenter

	) {		
		
	}

	numberOfItemsInList=():number=>{return this.presenter.itemsInList.length || 0}

	userLogged():boolean {
		try {
			if (this.presenter.user.email!=undefined && this.presenter.user.email!='') {
				return true;
			}
			return false;
		} catch (error) {
			return false;
		}
	}

	isLoading(): boolean {
		try {
			if (this.presenter.user.email=='') return true;	
		} catch (error) {			
		}		
		return false;
	}

	onError(error:any):void {		
		console.log(`ngOnInit ${error}`);
	}

	onListMode() {
		this.presenter.setListMode();		
	}

	onBuyMode() {
		this.presenter.setBuyMode();
	}

	onSectionExpanded($event: SectionModel) {		
		this.expandedSection=$event;
	} 
}
