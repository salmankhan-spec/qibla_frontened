import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { AdminMasjidService, StaffPublic } from '../../core/services/admin-masjid.service';
import { MasjidPublic } from '../../core/services/masjid.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button.component';

@Component({
  selector: 'app-manage-staff',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, NgIf, NgFor, TranslateModule, LoaderComponent, CustomButtonComponent],
  templateUrl: './manage-staff.component.html',
  styleUrl: './manage-staff.component.scss',
})
export class ManageStaffComponent implements OnInit {
  loading = true;
  masjids: MasjidPublic[] = [];
  staff: StaffPublic[] = [];
  selectedMasjidId = '';
  msg = '';
  err = '';

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    full_name: [''],
    phone: [''],
    user_role: ['imam', [Validators.required]],
    staff_role: ['imam', [Validators.required]],
    password: [''],
  });

  constructor(private fb: FormBuilder, private adminApi: AdminMasjidService) {}

  ngOnInit(): void {
    this.adminApi.listMasjids(1, 50).subscribe({
      next: (m) => {
        this.masjids = m.items;
        this.selectedMasjidId = m.items[0]?.id || '';
        if (this.selectedMasjidId) this.loadStaff();
      },
      complete: () => (this.loading = false),
      error: () => {
        this.err = 'Failed to load masjids';
        this.loading = false;
      },
    });
  }

  loadStaff() {
    this.msg = '';
    this.err = '';
    if (!this.selectedMasjidId) return;
    this.adminApi.listStaff(this.selectedMasjidId).subscribe({
      next: (s) => (this.staff = s),
      error: () => (this.err = 'Failed to load staff'),
    });
  }

  add() {
    this.msg = '';
    this.err = '';
    if (!this.selectedMasjidId || this.form.invalid) return;
    const v = this.form.value;
    this.adminApi
      .addStaff(this.selectedMasjidId, {
        email: v.email!,
        full_name: v.full_name || undefined,
        phone: v.phone || undefined,
        user_role: v.user_role as any,
        staff_role: v.staff_role as any,
        password: v.password || null,
      })
      .subscribe({
        next: (r) => {
          this.msg = r.temp_password ? `Created. Temp password: ${r.temp_password}` : 'Assigned/updated.';
          this.form.patchValue({ password: '' });
          this.loadStaff();
        },
        error: () => (this.err = 'Failed to add staff (check email/role)'),
      });
  }

  remove(userId: string) {
    this.msg = '';
    this.err = '';
    if (!this.selectedMasjidId) return;
    this.adminApi.removeStaff(this.selectedMasjidId, userId).subscribe({
      next: () => this.loadStaff(),
      error: () => (this.err = 'Failed to remove staff'),
    });
  }
}
