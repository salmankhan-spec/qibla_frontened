import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { GeolocationService } from '../../core/services/geolocation.service';
import { SubmissionService } from '../../core/services/submission.service';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button.component';

@Component({
  selector: 'app-submit-masjid',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, TranslateModule, CustomButtonComponent],
  templateUrl: './submit-masjid.component.html',
  styleUrl: './submit-masjid.component.scss',
})
export class SubmitMasjidComponent {
  submitting = false;
  done = false;
  error = '';

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    address: ['', [Validators.required, Validators.minLength(5)]],
    city: [''],
    area_name: [''],
    lat: [0, [Validators.required]],
    lng: [0, [Validators.required]],
    imam_or_moazzin_contact: [''],
    imam_name: [''],
    imam_email: [''],
    imam_phone: [''],
    photosCsv: [''],
    details: [''],
  });

  constructor(private fb: FormBuilder, private geo: GeolocationService, private api: SubmissionService) {}

  async useMyLocation() {
    const pos = await this.geo.getCurrentPosition();
    this.form.patchValue({ lat: pos.lat, lng: pos.lng });
  }

  submit() {
    this.error = '';
    this.done = false;
    if (this.form.invalid) return;
    const v = this.form.value;
    const photos = (v.photosCsv || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    this.submitting = true;
    this.api
      .submit({
        name: v.name!,
        address: v.address!,
        city: v.city || undefined,
        area_name: v.area_name || undefined,
        lat: Number(v.lat),
        lng: Number(v.lng),
        imam_or_moazzin_contact: v.imam_or_moazzin_contact || undefined,
        imam_name: v.imam_name || undefined,
        imam_email: v.imam_email || undefined,
        imam_phone: v.imam_phone || undefined,
        photos,
        details: v.details || undefined,
      })
      .subscribe({
        next: () => {
          this.done = true;
          this.form.reset({
            name: '',
            address: '',
            city: '',
            area_name: '',
            lat: 0,
            lng: 0,
            imam_or_moazzin_contact: '',
            imam_name: '',
            imam_email: '',
            imam_phone: '',
            photosCsv: '',
            details: '',
          });
        },
        error: () => (this.error = 'Submission failed. Please try again.'),
        complete: () => (this.submitting = false),
      });
  }
}
