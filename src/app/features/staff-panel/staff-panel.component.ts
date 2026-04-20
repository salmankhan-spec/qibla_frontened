import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NgIf, NgFor } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';

import { StaffService } from '../../core/services/staff.service';
import { MasjidPublic } from '../../core/services/masjid.service';
import { ApiClient } from '../../core/services/api-client.service';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button.component';

@Component({
  selector: 'app-staff-panel',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, NgIf, NgFor, TranslateModule, CustomButtonComponent],
  templateUrl: './staff-panel.component.html',
  styleUrl: './staff-panel.component.scss',
})
export class StaffPanelComponent implements OnInit {
  masjids: MasjidPublic[] = [];
  selectedMasjidId = '';
  msg = '';
  err = '';

  form = this.fb.group({
    fajr: [''],
    dhuhr: [''],
    asr: [''],
    maghrib: [''],
    isha: [''],
    jumma: [''],
  });

  constructor(private fb: FormBuilder, private staffApi: StaffService, private api: ApiClient) {}

  ngOnInit(): void {
    this.staffApi.myMasjids().subscribe({
      next: (r) => {
        this.masjids = r.masjids || [];
        this.selectedMasjidId = this.masjids[0]?.id || '';
        this.patchFromSelected();
      },
    });
  }

  patchFromSelected() {
    const m = this.masjids.find((x) => x.id === this.selectedMasjidId);
    const t = m?.timings;
    this.form.patchValue({
      fajr: t?.fajr || '',
      dhuhr: t?.dhuhr || '',
      asr: t?.asr || '',
      maghrib: t?.maghrib || '',
      isha: t?.isha || '',
      jumma: t?.jumma || '',
    });
  }

  save() {
    this.msg = '';
    this.err = '';
    if (!this.selectedMasjidId) return;
    const payload: any = {};
    for (const [k, v] of Object.entries(this.form.value)) {
      if (!v) continue;
      payload[k] = StaffPanelComponent.normalizeTime(v as string);
    }
    this.api.put(`/api/v1/masjids/${this.selectedMasjidId}/timings`, payload).subscribe({
      next: () => (this.msg = 'Updated timings.'),
      error: () => (this.err = 'Failed to update timings.'),
    });
  }

  private static normalizeTime(input: string) {
    const raw = (input || '').trim();
    if (!raw) return raw;
    const parts = raw.split(':');
    if (parts.length < 2) return raw;
    const h = parts[0].padStart(2, '0');
    const m = parts[1].padStart(2, '0');
    const s = (parts[2] || '').padStart(2, '0');
    return parts.length >= 3 ? `${h}:${m}:${s}` : `${h}:${m}`;
  }
}
