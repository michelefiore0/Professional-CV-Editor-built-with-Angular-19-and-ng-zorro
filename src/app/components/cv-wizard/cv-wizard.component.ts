import { Component, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CVPreferences } from '../../models/cv-template.model';

@Component({
  selector: 'app-cv-wizard',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './cv-wizard.component.html',
  styleUrls: ['./cv-wizard.component.less']
})
export class CVWizardComponent {
  @Output() preferencesSelected = new EventEmitter<CVPreferences>();
  
  wizardForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.wizardForm = this.fb.group({
      userType: ['professional', Validators.required],
      hasPhoto: [true, Validators.required],
      experienceCount: ['1-3', Validators.required]
    });
  }

  onSubmit() {
    if (this.wizardForm.valid) {
      this.preferencesSelected.emit(this.wizardForm.value);
    }
  }
}
