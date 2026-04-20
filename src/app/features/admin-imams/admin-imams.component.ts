import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf, NgFor } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';

import { AdminMasjidService } from '../../core/services/admin-masjid.service';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

export interface ImamRow {
  masjid_id: string;
  masjid_name: string;
  city?: string;
  area_name?: string;
  imam_user_id?: string | null;
  imam_name?: string | null;
  imam_email?: string | null;
  imam_phone?: string | null;
}

@Component({
  selector: 'app-admin-imams',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, NgIf, NgFor, TranslateModule, CustomButtonComponent, LoaderComponent],
  templateUrl: './admin-imams.component.html',
  styleUrl: './admin-imams.component.scss',
})
export class AdminImamsComponent implements OnInit {
  loading = true;
  rows: ImamRow[] = [];
  error = '';
  success = '';
  editingMasjidId: string | null = null;
  page = 1;
  pageSize = 5;
  total = 0;
  q = '';
  city = '';
  hasImam: 'all' | 'yes' | 'no' = 'all';

  form = this.fb.group({
    imam_name: [''],
    imam_email: ['', [Validators.email]],
    imam_phone: [''],
  });

  constructor(private fb: FormBuilder, private api: AdminMasjidService) {}

  ngOnInit(): void {
    this.reload();
  }

  reload() {
    this.loading = true;
    this.error = '';
    this.success = '';
    const has_imam = this.hasImam === 'all' ? undefined : this.hasImam === 'yes';
    this.api.listImams(this.page, this.pageSize, { q: this.q || undefined, city: this.city || undefined, has_imam }).subscribe({
      next: (r) => {
        this.rows = r.items as any;
        this.total = r.total;
      },
      error: () => (this.error = 'Failed to load imam directory'),
      complete: () => (this.loading = false),
    });
  }

  startEdit(row: ImamRow) {
    this.success = '';
    this.error = '';
    this.editingMasjidId = row.masjid_id;
    this.form.reset({
      imam_name: row.imam_name || '',
      imam_email: row.imam_email || '',
      imam_phone: row.imam_phone || '',
    });
  }

  cancelEdit() {
    this.editingMasjidId = null;
  }

  save(row: ImamRow) {
    this.success = '';
    this.error = '';
    if (this.form.invalid) {
      this.error = 'Invalid imam email';
      return;
    }
    const payload = this.form.value;
    this.api.updateImam(row.masjid_id, payload as any).subscribe({
      next: (updated) => {
        this.rows = this.rows.map((x) => (x.masjid_id === row.masjid_id ? (updated as any) : x));
        this.success = 'Imam updated';
        this.editingMasjidId = null;
      },
      error: () => (this.error = 'Failed to update imam'),
    });
  }

  next() {
    if (this.page >= this.maxPage) return;
    this.page += 1;
    this.reload();
  }

  prev() {
    if (this.page <= 1) return;
    this.page -= 1;
    this.reload();
  }

  get maxPage() {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }
}
