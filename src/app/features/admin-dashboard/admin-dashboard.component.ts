import { Component, OnInit } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';

import { AdminMasjidService } from '../../core/services/admin-masjid.service';
import { MasjidPublic } from '../../core/services/masjid.service';
import { SubmissionPublic, SubmissionService } from '../../core/services/submission.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, TranslateModule, FormsModule, LoaderComponent, CustomButtonComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  loading = true;
  masjids: MasjidPublic[] = [];
  pending: SubmissionPublic[] = [];
  masjidTotal = 0;
  pendingTotal = 0;
  page = 1;
  pageSize = 5;
  q = '';
  error = '';

  constructor(private adminApi: AdminMasjidService, private subsApi: SubmissionService) {}

  ngOnInit(): void {
    this.reload();
  }

  reload() {
    this.loading = true;
    this.error = '';
    this.adminApi.listMasjids(this.page, this.pageSize, { q: this.q || undefined }).subscribe({
      next: (r) => {
        this.masjids = r.items;
        this.masjidTotal = r.total;
      },
      error: () => (this.error = 'Failed to load masjids'),
      complete: () => (this.loading = false),
    });
    this.subsApi.listPending(this.page, this.pageSize, { q: this.q || undefined }).subscribe({
      next: (r) => {
        this.pending = r.items;
        this.pendingTotal = r.total;
      },
      error: () => {},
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
    const total = Math.max(this.masjidTotal, this.pendingTotal);
    return Math.max(1, Math.ceil(total / this.pageSize));
  }
}
