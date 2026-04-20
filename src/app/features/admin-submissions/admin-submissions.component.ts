import { Component, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';

import { SubmissionPublic, SubmissionService } from '../../core/services/submission.service';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-admin-submissions',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, TranslateModule, FormsModule, CustomButtonComponent, LoaderComponent],
  templateUrl: './admin-submissions.component.html',
  styleUrl: './admin-submissions.component.scss',
})
export class AdminSubmissionsComponent implements OnInit {
  loading = true;
  subs: SubmissionPublic[] = [];
  total = 0;
  page = 1;
  pageSize = 5;
  q = '';
  error = '';

  constructor(private api: SubmissionService) {}

  ngOnInit(): void {
    this.reload();
  }

  reload() {
    this.loading = true;
    this.error = '';
    this.api.listPending(this.page, this.pageSize, { q: this.q || undefined }).subscribe({
      next: (r) => {
        this.subs = r.items;
        this.total = r.total;
      },
      error: () => (this.error = 'Failed to load. Please login as admin.'),
      complete: () => (this.loading = false),
    });
  }

  approve(id: string) {
    this.api.review(id, true, 'Approved', true).subscribe({ next: () => this.reload() });
  }

  reject(id: string) {
    this.api.review(id, false, 'Rejected').subscribe({ next: () => this.reload() });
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
