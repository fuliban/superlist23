import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';

import { FrequentProduct } from 'src/domain/usecases/get-frequent-products.usecase';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ItemsInActiveList } from 'src/domain/entities/items-in-active-list';
import { ItemsNotInActiveList } from 'src/domain/entities/items-not-in-active-list';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { DataModuleService } from 'src/data/data.module.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';
import { foldText } from 'src/base/utils/text';

// How often each product is bought, most frequent first.
@Component({
    selector: 'app-frequent-products',
    templateUrl: './frequent-products.component.html',
    styleUrls: ['./frequent-products.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FrequentProductsComponent implements OnInit, OnDestroy {
  // undefined until the first load, so the "no products" message does not flash.
  products?:FrequentProduct[];
  // Code of the product whose recent purchases are shown, if any.
  expanded?:string;
  // Text typed in the search box; empty shows every product.
  query:string='';

  private subscription?:Subscription;

  constructor(
    public presenter:AngularPresenter,
    private historicRepo:HistoricRepository,
    private activeUser:ActiveUser,
    private itemsInList:ItemsInActiveList,
    private itemsNotInList:ItemsNotInActiveList,
    private dataService:DataModuleService
  ) { }

  ngOnInit(): void {
    const usecase=this.dataService.getFrequentProductsFactory(this.historicRepo, this.activeUser, this.itemsInList, this.itemsNotInList);
    this.subscription=usecase.execute().subscribe({
      next: products=>this.products=products,
      error: ()=>this.products=[],
    });
  }

  // Closes the Firestore listener.
  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  // The products whose name contains the search text, ignoring case and accents.
  visibleProducts(): FrequentProduct[] {
    const folded=foldText(this.query.trim());
    if (!folded) return this.products ?? [];
    return (this.products ?? []).filter(product=>foldText(product.description).includes(folded));
  }

  clearSearch() {
    this.query='';
  }

  // Shows or hides the product's recent purchases; one product at a time.
  toggle(product:FrequentProduct) {
    this.expanded=this.isExpanded(product) ? undefined : product.productcode;
  }

  isExpanded(product:FrequentProduct): boolean {
    return this.expanded===product.productcode;
  }

  // Whole days, at least one: purchases on the same day count once.
  everyDays(product:FrequentProduct): number {
    return Math.max(1, Math.round(product.everyDays));
  }
}
