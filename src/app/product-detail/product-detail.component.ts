import { ToastService } from 'src/app/toast/toast.service';
import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { debounceTime, filter, Observable, of, Subject, Subscription, switchMap, take } from 'rxjs';

import { ProductRepository } from 'src/context/products/domain/repositories/product.repository';
import { ProductModel } from 'src/context/products/domain/models/product-model';
import { UsecaseFactory } from 'src/context/products/infrastructure/usecase-factory';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ActiveSections } from 'src/domain/entities/active-sections';
import { UserModel } from 'src/domain/models/user-model';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';
import { createThumbnail, isUploadedPhoto } from 'src/infrastructure/image/create-thumbnail';


@Component({
    selector: 'app-product-detail',
    templateUrl: './product-detail.component.html',
    styleUrls: ['./product-detail.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  @ViewChild("sectionPicker") sectionPicker?: ElementRef<HTMLElement>;

  // Section menu opened by the "+" button.
  sectionMenuOpen: boolean=false;

  public productInEdition: ProductModel=<ProductModel>{};

  // true: editing /product/:productCode ; false: creating /createProduct/:section
  bEditMode: boolean=false;
  sections: string[]=[];

  private descriptionChanges=new Subject<string>();
  private subscriptions=new Subscription();

  constructor(private toast:ToastService, private route: ActivatedRoute,
              private location: Location,
              public presenter:AngularPresenter,
              private activeUser:ActiveUser,
              private activeSections:ActiveSections,
              private productRepo:ProductRepository,
              private usecases:UsecaseFactory
  ) {
  }

  ngOnInit() {
    const productCode=this.route.snapshot.paramMap.get('productCode');
    this.bEditMode=!!productCode;

    this.subscriptions.add(this.loggedUser().subscribe(user=>{
      this.sections=this.activeSections.getSections().map(section=>section.name);

      if (productCode) {
        this.productRepo.getProductByCode({productCode, userid:user.id}).subscribe(product=>{
          if (product) {
            this.productInEdition={...product};
          } else {
            this.toast.show(this.presenter.translator.getERROR());
          }
        });
      } else {
        this.productInEdition={
          uid:'',
          code:'',
          description:'',
          photo:'',
          useruid:user.id,
          sectionName:this.route.snapshot.paramMap.get('section') || '',
          favourite:false
        };
      }
    }));

    // New products get a free code derived from the description; only the latest description counts.
    const generateCode=this.usecases.generateProductCodeFactory(this.productRepo, this.activeUser);
    this.subscriptions.add(this.descriptionChanges.pipe(
      debounceTime(300),
      switchMap(description=>generateCode.execute({description}))
    ).subscribe(code=>this.productInEdition.code=code));
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // The active user, waiting for the login to finish if the page was reloaded.
  private loggedUser(): Observable<UserModel> {
    const user=this.activeUser.getUser();
    if (user.id) return of(user);
    return this.activeUser.userSubject.pipe(filter(u=>!!u.id), take(1));
  }

  save() {
    if (!this.productInEdition.code) {
      this.toast.show(this.presenter.translator.getPROWOUTC());
      return;
    }

    const usecase=this.bEditMode
      ? this.usecases.updateProductFactory(this.productRepo, this.activeUser)
      : this.usecases.createProductFactory(this.productRepo, this.activeUser);

    usecase.execute({product:this.productInEdition}).pipe(take(1)).subscribe(saved=>{
      if (!saved) {
        this.toast.show(this.presenter.translator.getERROR());
      } else if (this.bEditMode) {
        this.toast.show(this.presenter.translator.getUPDPROD());
      } else {
        this.toast.show(this.presenter.translator.getCREPROD());
        this.location.back();
      }
    });
  }

  onDescChange(value:string) {
    if (!this.bEditMode) this.descriptionChanges.next(value);
  }

  onChangeFavourite(oProduct:ProductModel): void {
    oProduct.favourite=!oProduct.favourite;
  }

  goBack(): void {
    this.location.back();
  }

  // A photo chosen on the device (camera or gallery) becomes a small thumbnail stored
  // in the product itself; it is saved with the Save button, like the other fields.
  async onPhotoSelected(event: Event) {
    const input=event.target as HTMLInputElement;
    const file=input.files?.[0];
    input.value='';  // choosing the same file again must fire change again
    if (!file) return;

    try {
      this.productInEdition.photo=await createThumbnail(file);
    } catch {
      this.toast.show(this.presenter.translator.getERROR());
    }
  }

  removePhoto() {
    this.productInEdition.photo='';
  }

  // An uploaded photo is a long data URL: it is not shown in the image URL field.
  isUploadedPhoto(prod: ProductModel): boolean {
    return isUploadedPhoto(prod?.photo);
  }

  imgProduct(prod: ProductModel): string {
    if (!prod || !prod.photo || prod.photo=='')
      return '';
    else
      return prod.photo;
  }

  favColor(prod:ProductModel): string {
    if (prod && prod.favourite) return 'fgAccent'; else return 'fgSecondary';
  }

  setSection(stText:string) {
    if (this.productInEdition) this.productInEdition.sectionName=stText;
    this.sectionMenuOpen=false;
  }

  toggleSectionMenu() {
    this.sectionMenuOpen=!this.sectionMenuOpen;
  }

  // A click anywhere outside the "+" button and its menu closes the menu.
  @HostListener('document:click', ['$event'])
  onDocumentClick(event:MouseEvent) {
    if (this.sectionMenuOpen && !this.sectionPicker?.nativeElement.contains(event.target as Node)) {
      this.sectionMenuOpen=false;
    }
  }
}
