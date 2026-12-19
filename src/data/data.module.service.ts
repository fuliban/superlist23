import { Injectable } from '@angular/core';
import { AppService } from 'src/domain/app.service';
import { ActiveList } from 'src/domain/entities/active-list';
import { ActiveSections } from 'src/domain/entities/active-sections';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ItemsInActiveList } from 'src/domain/entities/items-in-active-list';
import { ItemsNotInActiveList } from 'src/domain/entities/items-not-in-active-list';
import { ItemsRecentlyPurchased } from 'src/domain/entities/items-recently-purchased';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { ProductRepository } from 'src/domain/repositories/product.repository';
import { UserRepository } from 'src/domain/repositories/user.repository';
import { AddProductToListUsecase } from 'src/domain/usecases/add-product-to-list.usecase';
import { ChangeProductFavouriteUsecase } from 'src/domain/usecases/change-product-favourite.usecase';
import { DecreaseQuantityUsecase } from 'src/domain/usecases/decrease-quantity.usecase';
import { IncreaseQuantityUsecase } from 'src/domain/usecases/increase-quantity.usecase';
import { PurchaseProductUsecase } from 'src/domain/usecases/purchase-product.usecase';
import { UndoPurchaseUsecase } from 'src/domain/usecases/undo-purchase.usecase';
import { GetPurchaseHistoryUsecase } from 'src/domain/usecases/get-purchase-history.usecase';
import { GetFrequentProductsUsecase } from 'src/domain/usecases/get-frequent-products.usecase';
import { RemoveProductFromListUsecase } from 'src/domain/usecases/remove-product-from-list.usecase';
import { UserLogin } from 'src/domain/usecases/user-login';
import { UserLogoutUsecase } from 'src/domain/usecases/user-logout.usecase';
import { SaveSectionsOrderUsecase } from 'src/domain/usecases/save-sections-order.usecase';
import { CreateSectionUsecase } from 'src/domain/usecases/create-section.usecase';
import { RenameSectionUsecase } from 'src/domain/usecases/rename-section.usecase';

@Injectable({
  providedIn: 'root'
})

export class DataModuleService {
  //todo hay dos factory de user login, por qué?
  userLoginFactory=(appService:AppService, 
                    userRepo:UserRepository, 
                    listRepo:ListRepository, 
                    activeUser:ActiveUser,
                    activeList:ActiveList,
                    activeSections:ActiveSections,
                    itemsInActiveList:ItemsInActiveList,
                    itemsNotInActiveList:ItemsNotInActiveList,
                    itemsRecenltyPurchased:ItemsRecentlyPurchased) => new UserLogin(appService, userRepo,listRepo,activeUser,activeList,activeSections,itemsInActiveList,itemsNotInActiveList,itemsRecenltyPurchased)

  userLogoutFactory=(activeUser:ActiveUser,
                     activeList:ActiveList,
                     activeSections:ActiveSections,
                     itemsInActiveList:ItemsInActiveList,
                     itemsNotInActiveList:ItemsNotInActiveList,
                     itemsRecentlyPurchased:ItemsRecentlyPurchased) => new UserLogoutUsecase(activeUser,activeList,activeSections,itemsInActiveList,itemsNotInActiveList,itemsRecentlyPurchased)

  addProductToListFactory=(listRepo:ListRepository, activeUser:ActiveUser)=>new AddProductToListUsecase(listRepo,activeUser)

  saveSectionsOrderFactory=(listRepo:ListRepository, activeUser:ActiveUser)=>new SaveSectionsOrderUsecase(listRepo,activeUser)

  createSectionFactory=(listRepo:ListRepository, activeUser:ActiveUser, activeSections:ActiveSections)=>new CreateSectionUsecase(listRepo,activeUser,activeSections)

  renameSectionFactory=(listRepo:ListRepository, activeUser:ActiveUser, activeSections:ActiveSections)=>new RenameSectionUsecase(listRepo,activeUser,activeSections)

  removeProductFromListFactory=(listRepo:ListRepository)=>new RemoveProductFromListUsecase(listRepo)
  
  increaseQuantityFactory=(listRepo:ListRepository)=>new IncreaseQuantityUsecase(listRepo)

  decreaseQuantityFactory=(listRepo:ListRepository)=>new DecreaseQuantityUsecase(listRepo)

  changeProductFavouriteFactory=(productRepo:ProductRepository)=> new ChangeProductFavouriteUsecase(productRepo)
  
  purchaseProductFactory=(listRepo:ListRepository, historicRepo:HistoricRepository)=> new PurchaseProductUsecase(listRepo,historicRepo)

  undoPurchaseFactory=(listRepo:ListRepository, historicRepo:HistoricRepository)=> new UndoPurchaseUsecase(listRepo,historicRepo)

  getPurchaseHistoryFactory=(historicRepo:HistoricRepository, activeUser:ActiveUser, itemsInList:ItemsInActiveList, itemsNotInList:ItemsNotInActiveList)=>
    new GetPurchaseHistoryUsecase(historicRepo,activeUser,itemsInList,itemsNotInList)

  getFrequentProductsFactory=(historicRepo:HistoricRepository, activeUser:ActiveUser, itemsInList:ItemsInActiveList, itemsNotInList:ItemsNotInActiveList)=>
    new GetFrequentProductsUsecase(historicRepo,activeUser,itemsInList,itemsNotInList)
  
  constructor() { }
}
