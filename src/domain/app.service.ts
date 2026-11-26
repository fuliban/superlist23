import { Injectable } from '@angular/core';
import { User } from 'firebase/auth';
import { Observable, of } from 'rxjs';
import { observableToBeFn } from 'rxjs/internal/testing/TestScheduler';
import { AuthService } from 'src/app/services/auth.service';
import { ProductList } from './models/product-list';
import { ProductModel } from './models/product-model';
import { SectionModel } from './models/section-model';
import { UserModel } from './models/user-model';
import { ItemModel } from './models/item-model';
import { AuthInfrService } from 'src/infrastructure/auth-infr.service';

@Injectable({
  providedIn: 'root'
})
export class AppService {

  public activeProductList: Observable<string>=of (<string>{})
  
  constructor(
    
  ) {
  
  }
}
