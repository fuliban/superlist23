import { Component, ChangeDetectionStrategy } from '@angular/core';
import { take } from 'rxjs';

import { ItemModel } from 'src/domain/models/item-model';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ActiveList } from 'src/domain/entities/active-list';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { DataModuleService } from 'src/data/data.module.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';
import { ToastService } from 'src/app/toast/toast.service';

// One suggestion, split around the matched text so the template can highlight it.
export interface Suggestion {
	item: ItemModel;
	before: string;
	match: string;
	after: string;
}

// Lowercase without accents, so "limon" finds "Limón".
export function foldText(text:string): string {
	return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Products whose description contains the query, once it has at least minLength characters.
export function findSuggestions(items:ItemModel[], query:string, minLength:number): Suggestion[] {
	const folded=foldText(query.trim());
	if (folded.length<minLength) return [];

	const suggestions:Suggestion[]=[];
	for (const item of items) {
		const description=item.product?.description?.normalize('NFC');
		if (!description) continue;
		// On NFC text, removing accents keeps one character per letter, so positions match the original.
		const position=foldText(description).indexOf(folded);
		if (position<0) continue;
		suggestions.push({
			item,
			before: description.slice(0, position),
			match: description.slice(position, position+folded.length),
			after: description.slice(position+folded.length),
		});
	}
	return suggestions.sort((a,b)=>a.item.product.description.localeCompare(b.item.product.description));
}

// Search box over the products that are not in the list yet; picking one adds it to the list.
@Component({
    selector: 'app-product-search',
    templateUrl: './product-search.component.html',
    styleUrls: ['./product-search.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ProductSearchComponent {
	static readonly MIN_LENGTH=3;

	query:string='';
	// Suggestion selected with the arrow keys; -1 when none.
	highlighted:number=-1;
	private open:boolean=false;

	constructor(
		public presenter:AngularPresenter,
		private toast:ToastService,
		private activeUser:ActiveUser,
		private activeList:ActiveList,
		private listRepo:ListRepository,
		private dataService:DataModuleService
	) {
	}

	// presenter.itemsNotInList is kept up to date by a Firestore listener.
	suggestions(): Suggestion[] {
		if (!this.open) return [];
		return findSuggestions(this.presenter.itemsNotInList, this.query, ProductSearchComponent.MIN_LENGTH);
	}

	onQueryChange(value:string) {
		this.query=value;
		this.open=true;
		this.highlighted=-1;
	}

	onKeydown(event:KeyboardEvent) {
		const suggestions=this.suggestions();
		switch (event.key) {
			case 'ArrowDown':
				if (suggestions.length) this.highlighted=(this.highlighted+1)%suggestions.length;
				event.preventDefault();
				break;
			case 'ArrowUp':
				if (suggestions.length) this.highlighted=(this.highlighted-1+suggestions.length)%suggestions.length;
				event.preventDefault();
				break;
			case 'Enter':
				if (this.highlighted>=0 && this.highlighted<suggestions.length) this.select(suggestions[this.highlighted]);
				break;
			case 'Escape':
				this.close();
				break;
		}
	}

	onBlur() {
		this.close();
	}

	close() {
		this.open=false;
		this.highlighted=-1;
	}

	select(suggestion:Suggestion) {
		this.close();
		this.addToList(suggestion.item);
	}

	private addToList(item:ItemModel) {
		const usecase=this.dataService.addProductToListFactory(this.listRepo,this.activeUser);
		usecase.execute({productid:item.product.uid, listname:this.activeList.getList().name}).pipe(take(1)).subscribe(added=>{
			if (added) {
				this.toast.show(this.presenter.translator.getADDPROD());
				this.query='';
			} else {
				this.toast.show(this.presenter.translator.getERROR());
			}
		});
	}
}
