import { ToastService } from 'src/app/toast/toast.service';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { take } from 'rxjs';

import { ActiveUser } from 'src/domain/entities/active-user';
import { ActiveSections } from 'src/domain/entities/active-sections';
import { ListRepository } from 'src/domain/repositories/list.repository';
import { normalizeSectionName } from 'src/domain/models/section-name';
import { SectionSaveResult } from 'src/domain/usecases/create-section.usecase';
import { DataModuleService } from 'src/data/data.module.service';
import { AngularPresenter } from 'src/infrastructure/presenter/angular-presenter';


// /createSection creates a section; /section/:sectionName renames one.
@Component({
    selector: 'app-section-detail',
    templateUrl: './section-detail.component.html',
    styleUrls: ['./section-detail.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SectionDetailComponent implements OnInit {
  section: {name:string} = {name:''};

  bEditMode: boolean=false;
  private originalName: string='';

  constructor(private toast:ToastService, private route: ActivatedRoute,
    private location: Location,
    public presenter:AngularPresenter,
    private activeUser:ActiveUser,
    private activeSections:ActiveSections,
    private listRepo:ListRepository,
    private dataService:DataModuleService
  ) {
  }

  ngOnInit(): void {
    const name=this.route.snapshot.paramMap.get('sectionName');
    this.bEditMode=!!name;
    this.originalName=name || '';
    this.section={name:this.originalName};
  }

  save() {
    const result$=this.bEditMode
      ? this.dataService.renameSectionFactory(this.listRepo, this.activeUser, this.activeSections)
          .execute({oldName:this.originalName, newName:this.section.name})
      : this.dataService.createSectionFactory(this.listRepo, this.activeUser, this.activeSections)
          .execute({name:this.section.name});

    result$.pipe(take(1)).subscribe(result=>this.onSaved(result));
  }

  private onSaved(result:SectionSaveResult) {
    const translator=this.presenter.translator;
    switch (result) {
      case 'empty':
        this.toast.show(translator.getSECNONAME());
        break;
      case 'exists':
        this.toast.show(translator.getSECEXISTS());
        break;
      case 'error':
        this.toast.show(translator.getERROR());
        break;
      case 'unchanged':
        this.location.back();
        break;
      case 'saved':
        if (this.bEditMode) {
          this.originalName=normalizeSectionName(this.section.name).trim();
          this.toast.show(translator.getUPDSEC());
        } else {
          this.toast.show(translator.getADDSEC());
          this.location.back();
        }
        break;
    }
  }

  onNameChange(value:string) {
    this.section.name=normalizeSectionName(value);
  }

  goBack(): void {
    this.location.back();
  }
}
