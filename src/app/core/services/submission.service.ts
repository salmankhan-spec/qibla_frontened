import { Injectable } from '@angular/core';

import { ApiClient } from './api-client.service';

export interface SubmissionCreate {
  name: string;
  address: string;
  area_name?: string;
  city?: string;
  state?: string;
  country?: string;
  lat: number;
  lng: number;
  qibla_bearing?: number;
  imam_or_moazzin_contact?: string;
  imam_name?: string;
  imam_email?: string;
  imam_phone?: string;
  photos: string[];
  details?: string;
}

export interface SubmissionPublic {
  id: string;
  name: string;
  address: string;
  city?: string;
  area_name?: string;
  lat: number;
  lng: number;
  imam_name?: string;
  imam_email?: string;
  imam_phone?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reviewed_at?: string;
  review_note?: string;
}

@Injectable({ providedIn: 'root' })
export class SubmissionService {
  constructor(private api: ApiClient) {}

  submit(payload: SubmissionCreate) {
    return this.api.post<SubmissionPublic>('/api/v1/submissions', payload);
  }

  listPending(page = 1, pageSize = 5, opts?: { q?: string }) {
    const params: any = { page, page_size: pageSize };
    if (opts?.q) params.q = opts.q;
    return this.api.get<{ items: SubmissionPublic[]; total: number; page: number; page_size: number }>('/api/v1/submissions', params);
  }

  review(id: string, approve: boolean, review_note?: string, verify = true) {
    return this.api.post<{ ok: boolean }>(`/api/v1/submissions/${id}/review`, { approve, review_note, verify });
  }
}
