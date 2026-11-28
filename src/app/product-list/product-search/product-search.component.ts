import { Component, ViewChild, ElementRef, AfterViewInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subscription, take } from 'rxjs';

import { ItemModel } from 'src/domain/models/item-model';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ActiveList } from 'src/domain/entities/active-list';
import { ItemsNotInActiveList } from 'src/domain/entities/items-not-in-active-list';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { DataModuleService } from 'src/data/data.module.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

declare var M: any;

// Autocomplete over the products that are not in the list yet; picking one adds it to the list.
@Component({
    selector: 'app-product-search',
    templateUrl: './product-search.component.html',
    styleUrls: ['./product-search.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ProductSearchComponent implements AfterViewInit, OnDestroy {
	@ViewChild('someInput') someInput: ElementRef = <ElementRef>{};

	private autocomplete:any;
	// Description shown in the autocomplete -> product id.
	private productIdByDescription=new Map<string,string>();
	private itemsSubscription?:Subscription;

	constructor(
		private presenter:AngularPresenter,
		private activeUser:ActiveUser,
		private activeList:ActiveList,
		private itemsNotInActiveList:ItemsNotInActiveList,
		private listRepo:ListRepository,
		private dataService:DataModuleService
	) {
	}

	ngAfterViewInit() {
		this.autocomplete=M.Autocomplete.init(this.someInput.nativeElement, {
			minLength: 3,
			onAutocomplete: (description:string)=>this.addToList(description)
		});

		// Items are loaded at login and kept up to date by a Firestore listener.
		this.loadSuggestions(this.itemsNotInActiveList.getItemsNotInActiveList());
		this.itemsSubscription=this.itemsNotInActiveList.itemsSubject.subscribe(items=>this.loadSuggestions(items));
	}

	ngOnDestroy() {
		this.itemsSubscription?.unsubscribe();
		this.autocomplete?.destroy?.();
	}

	private loadSuggestions(items:ItemModel[]) {
		this.productIdByDescription=new Map(
			items.filter(item=>item.product?.description)
			     .map(item=>[item.product.description, item.product.uid])
		);

		// Materialize expects {"text": imageUrlOrNull}.
		const data:{[description:string]:null}={};
		this.productIdByDescription.forEach((_id,description)=>data[description]=null);
		this.autocomplete?.updateData(data);
	}

	private addToList(description:string) {
		const productid=this.productIdByDescription.get(description);
		if (!productid) return;

		const usecase=this.dataService.addProductToListFactory(this.listRepo,this.activeUser);
		usecase.execute({productid, listname:this.activeList.getList().name}).pipe(take(1)).subscribe(added=>{
			if (added) {
				M.toast({html: `${this.presenter.translator.getADDPROD()}`});
				this.someInput.nativeElement.value='';
			} else {
				M.toast({html: `${this.presenter.translator.getERROR()}`});
			}
		});
	}
}
