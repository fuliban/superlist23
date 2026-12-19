import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';

import { PurchaseHistoryEntry } from 'src/domain/models/purchase-history-entry';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ItemsInActiveList } from 'src/domain/entities/items-in-active-list';
import { ItemsNotInActiveList } from 'src/domain/entities/items-not-in-active-list';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { DataModuleService } from 'src/data/data.module.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';

// The most recent purchases, newest first.
@Component({
    selector: 'app-purchase-history',
    templateUrl: './purchase-history.component.html',
    styleUrls: ['./purchase-history.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class PurchaseHistoryComponent implements OnInit, OnDestroy {
  static readonly LIMIT=100;

  // undefined until the first load, so the "no purchases" message does not flash.
  entries?:PurchaseHistoryEntry[];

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
    const usecase=this.dataService.getPurchaseHistoryFactory(this.historicRepo, this.activeUser, this.itemsInList, this.itemsNotInList);
    this.subscription=usecase.execute({limit:PurchaseHistoryComponent.LIMIT}).subscribe({
      next: entries=>this.entries=entries,
      error: ()=>this.entries=[],
    });
  }

  // Closes the Firestore listener.
  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
