import { ToastService } from 'src/app/toast/toast.service';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { take } from 'rxjs';

import { ItemModel } from 'src/domain/models/item-model';
import { ActiveList } from 'src/domain/entities/active-list';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { DataModuleService } from 'src/data/data.module.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';


// Products bought in the last few minutes; unchecking one undoes the purchase:
// the product goes back to the shopping list and its historical record is deleted.
@Component({
    selector: 'app-purchased-list',
    templateUrl: './purchased-list.component.html',
    styleUrls: ['./purchased-list.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class PurchasedListComponent {

  constructor(private toast:ToastService, 
    public presenter:AngularPresenter,
    private activeList:ActiveList,
    private listRepo:ListRepository,
    private historicRepo:HistoricRepository,
    private dataService:DataModuleService
  ) {
  }

  productsSortedByLastBuy(items:ItemModel[]) {
    return [...(items ?? [])].sort((a, b)=>{
      if (!a.product.lastBuy) return 1;
      if (!b.product.lastBuy) return -1;
      return b.product.lastBuy.getTime()-a.product.lastBuy.getTime();
    });
  }

  // Once back in the list (status 'P') the item drops out of this list on the next Firestore update.
  onUncheck(item:ItemModel, event:Event) {
    const checkbox=event.target as HTMLInputElement;
    const usecase=this.dataService.undoPurchaseFactory(this.listRepo, this.historicRepo);
    usecase.execute({item, listname:this.activeList.getList().name}).pipe(take(1)).subscribe(undone=>{
      if (undone) {
        this.toast.show(this.presenter.translator.getADDPROD());
      } else {
        checkbox.checked=true;
        this.toast.show(this.presenter.translator.getERROR());
      }
    });
  }
}
