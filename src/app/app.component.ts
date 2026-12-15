import { firstValueFrom } from 'rxjs';
import { encodeCV, decodeCV, maxBytes } from './models/cv-file';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { TemplateSelectorComponent } from './components/template-selector/template-selector.component';
import { CVWizardComponent } from './components/cv-wizard/cv-wizard.component';
import { ModernTemplateComponent } from './components/cv-templates/modern-template.component';
import { ClassicTemplateComponent } from './components/cv-templates/classic-template.component';
import { CreativeTemplateComponent } from './components/cv-templates/creative-template.component';
import { MinimalTemplateComponent } from './components/cv-templates/minimal-template.component';
import { ProfessionalTemplateComponent } from './components/cv-templates/professional-template.component';
import { TechTemplateComponent } from './components/cv-templates/tech-template.component';
import { ExecutiveTemplateComponent } from './components/cv-templates/executive-template.component';
import { SimpleTemplateComponent } from './components/cv-templates/simple-template.component';
import { BusinessCleanTemplateComponent } from './components/cv-templates/business-clean-template.component';
import { CVEditorComponent } from './components/cv-editor/cv-editor.component';
import { CVTemplate, CVData } from './models/cv-template.model';
import { CVTemplateService } from './services/cv-template.service';
import { PdfExportService } from './services/pdf-export.service';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    NzLayoutModule,
    NzIconModule,
    NzButtonModule,
    NzMessageModule,
    CVWizardComponent,
    TemplateSelectorComponent,
    ModernTemplateComponent,
    ClassicTemplateComponent,
    CreativeTemplateComponent,
    MinimalTemplateComponent,
    ProfessionalTemplateComponent,
    TechTemplateComponent,
    ExecutiveTemplateComponent,
    SimpleTemplateComponent,
    BusinessCleanTemplateComponent,
    CVEditorComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: [
    './app.component.less', 
    './components/cv-preview-styles.less',
    './components/cv-templates-responsive.less',
    './components/cv-multipage-styles.less'
  ]
})
export class AppComponent {
  title = 'cv-editor-angular';
  showWizard = false;
  showTemplateSelector = false;
  selectedTemplate: CVTemplate | null = null;
  cvData: CVData | null = null;
  showEditor = false;
  userPreferences: any = null;
  exporting = false;
  opening = false;

  constructor(
    private templateService: CVTemplateService,
    private pdfExportService: PdfExportService,
    private message: NzMessageService
  ) {}

  createNewCV() {
    this.showWizard = true;
  }

  onPreferencesSelected(preferences: any) {
    this.userPreferences = preferences;
    this.showWizard = false;
    this.showTemplateSelector = true;
  }

  onTemplateSelected(template: CVTemplate) {
    this.selectedTemplate = template;
    this.showTemplateSelector = false;
    
    if (this.cvData) {
      this.cvData.userType = this.userPreferences.userType;
      return;
    }
    const userType = this.userPreferences?.userType || 'professional';
    this.templateService.getSampleData(userType).subscribe(data => {
      this.cvData = data;
    });
  }

  backToTemplates() {
    this.selectedTemplate = null;

    this.showTemplateSelector = true;
    this.showEditor = false;
  }

  backToWizard() {
    this.showTemplateSelector = false;
    this.showWizard = true;
  }

  editCV() {
    this.showEditor = true;
  }

  onDataChanged(newData: CVData) {
    this.cvData = newData;
    this.showEditor = false;
  }

  backToPreview() {
    this.showEditor = false;
  }

  home() {
    if (this.cvData && !confirm('Chiudere il CV? Le modifiche non scaricate andranno perse.')) return;
    this.showWizard = this.showTemplateSelector = this.showEditor = false;
    this.selectedTemplate = this.cvData = this.userPreferences = null;
  }

  saveDraft() {
    if (!this.cvData || !this.selectedTemplate) return;
    const source = encodeCV(this.selectedTemplate.id, this.cvData);
    const blob = new Blob([source], { type: 'application/json' });
    if (blob.size > maxBytes) {
      this.message.error('La bozza supera 5 MB. Riduci la foto o il testo.');
      return;
    }
    try {
      decodeCV(source);
    } catch {
      this.message.error('Controlla i dati e il limite di 500 voci per sezione.');
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'curriculum.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async openDraft(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.opening) return;
    if (file.size > maxBytes) {
      this.message.error('Il limite per la bozza è 5 MB.');
      return;
    }
    this.opening = true;
    try {
      const { templateId, data } = decodeCV(await file.text());
      const template = await firstValueFrom(this.templateService.getTemplateById(templateId));
      if (!template || template.disabled) {
        this.message.error('Il modello della bozza non è disponibile.');
        return;
      }
      const count = data.experience.length;
      this.userPreferences = {
        userType: data.userType, hasPhoto: template.hasPhoto,
        experienceCount: count === 0 ? '0' : count > 3 ? '4+' : '1-3'
      };
      this.selectedTemplate = template;
      this.cvData = data;
    } catch {
      this.message.error('File non valido. Seleziona una bozza JSON di CV Editor.');
    } finally {
      this.opening = false;
    }
  }

  async downloadPDF() {
    if (!this.cvData || !this.selectedTemplate || this.exporting) return;
    this.exporting = true;
    try {
      const name = this.cvData.personalInfo.name.trim().replace(/\s+/g, '_');
      await this.pdfExportService.exportToPdf('cv-template', 'CV_' + name);
      this.message.success('PDF generato');
    } catch {
      this.message.error('Errore durante il download del PDF');
    } finally {
      this.exporting = false;
    }
  }
}
