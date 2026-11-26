import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { ProductListComponent } from './product-list/product-list.component';
import { SectionListComponent } from './product-list/section-list/section-list.component';
import { ProductInComponent } from './product-list/section-list/product-in/product-in.component';
import { ChangefavouritePipe } from './pipes/changefavourite.pipe';
import { QuantityPipe } from './pipes/quantity.pipe';

import { TwolinesdescPipe } from './pipes/twolinesdesc.pipe';
import { TimeagoPipe } from './pipes/timeago.pipe';

import { ProductOutComponent } from './product-list/section-list/product-out/product-out.component';
import { SectionBoxComponent } from './product-list/section-box/section-box.component';
import { ProductBoxComponent } from './product-list/section-box/product-box/product-box.component';
import { PurchasedListComponent } from './product-list/purchased-list/purchased-list.component';
import { ProductSearchComponent } from './product-list/product-search/product-search.component';
import { LoginComponent } from './login/login.component';
import { ProductDetailComponent } from './product-detail/product-detail.component';
import { SectionDetailComponent } from './section-detail/section-detail.component';
import { AdminSectionsComponent } from './admin-sections/admin-sections.component';
import { SettingsComponent } from './settings/settings.component';
import { LogoutComponent } from './logout/logout.component';

import { UserRepository } from 'src/domain/repositories/user.repository';
import { FirebaseUserRepo } from 'src/data/repositories/user/firebase-user-repo';

import { ListRepository } from 'src/domain/repositories/list.repository';
import { ProductRepository as list_ProductRepository } from 'src/domain/repositories/product.repository';
import { FirebaseProductRepo } from 'src/data/repositories/product/firebase-product-repo';

import {  ProductRepository as product_ProductRepository } from 'src/context/products/domain/repositories/product.repository'
import { FirebaseProductRepository as product_FirebaseProductRepo } from 'src/context/products/infrastructure/repositories/firebase-product.repository'

import { UserLogin } from 'src/domain/usecases/user-login';
import { FirebaseListRepo } from 'src/data/repositories/list/firebase-list-repo';
import { AuthInfrService } from 'src/infrastructure/auth-infr.service';
import { GoogleAuthInfrService } from 'src/infrastructure/google-auth-infr.service';
import { LoginProvider } from 'src/infrastructure/base/login-provider';
import { DataModuleService } from 'src/data/data.module.service';
import { HistoricRepository } from 'src/domain/repositories/historic.repository';
import { FirebaseHistoricRepo } from 'src/data/repositories/historic/firebase-historic-repo';
import { AppService } from 'src/domain/app.service';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ActiveSections } from 'src/domain/entities/active-sections';
import { ActiveList } from 'src/domain/entities/active-list';
import { ItemsInActiveList } from 'src/domain/entities/items-in-active-list';
import { ItemsNotInActiveList } from 'src/domain/entities/items-not-in-active-list';
import { ItemsRecentlyPurchased } from 'src/domain/entities/items-recently-purchased';

//todo quizá sobra
//todo hay dos userloginfactory, el otro en datamodule
const userLoginUseCaseFactory = (appService:AppService, 
                                  userRepo: UserRepository,
                                  listRepo:ListRepository, 
                                  activeUser:ActiveUser,
                                  activeList:ActiveList,
                                  activeSections:ActiveSections,
                                  itemsInActiveList:ItemsInActiveList,
                                  itemsNotInActiveList:ItemsNotInActiveList,
                                  itemsRecenltyPurchased:ItemsRecentlyPurchased) => new UserLogin(appService, userRepo,listRepo,activeUser,activeList,activeSections,itemsInActiveList,itemsNotInActiveList,itemsRecenltyPurchased);

export const userLoginUseCaseProvider = {
    provide: UserLogin,
    useFactory: userLoginUseCaseFactory,
    deps: [UserRepository],
};

//todo quizá sobra
const AuthInfrFactory = (loginProvider:LoginProvider,
                          dataModule:DataModuleService,
                          userRepo: UserRepository,
                          listRepo:ListRepository,
                          appService:AppService, 
                          activeUser:ActiveUser,
                          activeList:ActiveList,
                          activeSections:ActiveSections,
                          itemsInActiveList:ItemsInActiveList,
                          itemsNotInActiveList:ItemsNotInActiveList,
                          itemsRecenltyPurchased:ItemsRecentlyPurchased) => new AuthInfrService(loginProvider,dataModule,userRepo,listRepo,appService,activeUser,activeList,activeSections,itemsInActiveList,itemsNotInActiveList,itemsRecenltyPurchased);

export const authInfrProvider = {
    provide: AuthInfrService,
    useFactory: AuthInfrFactory,
    deps: [LoginProvider,DataModuleService,UserRepository,ListRepository,AppService,ActiveUser, ActiveList,ActiveSections,ItemsInActiveList,ItemsNotInActiveList],ItemsRecentlyPurchased,
};
/*
const AppServiceFactory = 
(authInfrService:AuthInfrService) => new AppService(authInfrService)

export const appServiceProvider= {
  provide: AppService,
  useFactory: AppServiceFactory,
  deps: [AuthInfrService],
}
*/
@NgModule({
  declarations: [    
    AppComponent,
    ProductListComponent,
    SectionListComponent,
    ProductInComponent,
    ProductOutComponent,
    SectionBoxComponent,    
    ProductBoxComponent, 
    PurchasedListComponent, 
    ProductSearchComponent, 
    LoginComponent, 
    ProductDetailComponent, 
    SectionDetailComponent, 
    AdminSectionsComponent, 
    SettingsComponent, 
    LogoutComponent,
    TimeagoPipe, 
    ChangefavouritePipe,
    QuantityPipe,
    TwolinesdescPipe,
    TimeagoPipe
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule
  ],
  providers: [
    { provide: UserRepository, useClass: FirebaseUserRepo },
    { provide: ListRepository, useClass: FirebaseListRepo },    
    { provide: list_ProductRepository, useClass: FirebaseProductRepo},
    { provide: product_ProductRepository, useClass: product_FirebaseProductRepo},
    { provide: HistoricRepository, useClass: FirebaseHistoricRepo},    
    userLoginUseCaseProvider,    
    authInfrProvider,    
    { provide: LoginProvider, useClass: GoogleAuthInfrService },
    
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
