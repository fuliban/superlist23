import { ToastService } from 'src/app/toast/toast.service';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { Subscription, take } from 'rxjs';
import { SectionModel } from 'src/domain/models/section-model';
import { ActiveSections } from 'src/domain/entities/active-sections';
import { ActiveUser } from 'src/domain/entities/active-user';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { DataModuleService } from 'src/data/data.module.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';


@Component({
    selector: 'app-admin-sections',
    templateUrl: './admin-sections.component.html',
    styleUrls: ['./admin-sections.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AdminSectionsComponent implements OnInit, OnDestroy {
  // Local copy, so reordering does not touch the active sections until saved.
  sections:SectionModel[]=[];

  private reordered=false;
  private sectionsSubscription?:Subscription;

  constructor(private toast:ToastService, 
    private location:Location,
    private router:Router,
    public presenter:AngularPresenter,
    private activeSections:ActiveSections,
    private activeUser:ActiveUser,
    private listRepo:ListRepository,
    private dataService:DataModuleService
  ) { }

  ngOnInit(): void {
    this.loadSections(this.activeSections.getSections());

    // Sections may still be loading (e.g. after reloading this page), or change elsewhere.
    this.sectionsSubscription=this.activeSections.sectionsSubject.subscribe(sections=>{
      if (!this.reordered) this.loadSections(sections);
    });
  }

  ngOnDestroy(): void {
    this.sectionsSubscription?.unsubscribe();
  }

  private loadSections(sections:SectionModel[]) {
    this.sections=sections.map(section=>({...section}));
  }

  onOrderUp(section: SectionModel) {
    this.swap(this.sections.indexOf(section), -1);
  }

  onOrderDown(section: SectionModel) {
    this.swap(this.sections.indexOf(section), +1);
  }

  private swap(index:number, offset:number) {
    const target=index+offset;
    if (index<0 || target<0 || target>=this.sections.length) return;

    [this.sections[index], this.sections[target]]=[this.sections[target], this.sections[index]];
    this.reordered=true;
  }

  onCreateSection() {
    this.router.navigate(['/createSection']);
  }

  save() {
    if (!this.reordered) {
      this.location.back();
      return;
    }

    const usecase=this.dataService.saveSectionsOrderFactory(this.listRepo,this.activeUser);
    usecase.execute({sections:this.sections}).pipe(take(1)).subscribe(saved=>{
      if (saved) {
        this.location.back();
      } else {
        this.toast.show(this.presenter.translator.getERROR());
      }
    });
  }
}
