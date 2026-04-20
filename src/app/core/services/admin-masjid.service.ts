import { Injectable } from '@angular/core';

import { ApiClient } from './api-client.service';
import { MasjidPublic } from './masjid.service';

export type StaffRole = 'imam' | 'moazzin';
export type StaffUserRole = 'imam' | 'moazzin';

export interface StaffPublic {
  user_id: string;
  email: string;
  full_name?: string;
  phone?: string;
  user_role: StaffUserRole;
  staff_role: StaffRole;
}

export interface StaffCreateResponse {
  user: StaffPublic;
  temp_password?: string | null;
}

@Injectable({ providedIn: 'root' })
export class AdminMasjidService {
  constructor(private api: ApiClient) {}

  listMasjids(page = 1, pageSize = 5, opts?: { city?: string; q?: string; is_verified?: boolean }) {
    const params: any = { page, page_size: pageSize };
    if (opts?.city) params.city = opts.city;
    if (opts?.q) params.q = opts.q;
    if (opts?.is_verified !== undefined) params.is_verified = opts.is_verified;
    return this.api.get<{ items: MasjidPublic[]; total: number; page: number; page_size: number }>('/api/v1/masjids', params);
  }

  listStaff(masjidId: string) {
    return this.api.get<StaffPublic[]>(`/api/v1/masjids/${masjidId}/staff`);
  }

  addStaff(masjidId: string, payload: { email: string; full_name?: string; phone?: string; user_role: StaffUserRole; staff_role: StaffRole; password?: string | null }) {
    return this.api.post<StaffCreateResponse>(`/api/v1/masjids/${masjidId}/staff`, payload);
  }

  removeStaff(masjidId: string, staffUserId: string) {
    return this.api.delete<{ ok: boolean }>(`/api/v1/masjids/${masjidId}/staff/${staffUserId}`);
  }

  listImams(page = 1, pageSize = 5, opts?: { q?: string; city?: string; has_imam?: boolean }) {
    const params: any = { page, page_size: pageSize };
    if (opts?.q) params.q = opts.q;
    if (opts?.city) params.city = opts.city;
    if (opts?.has_imam !== undefined) params.has_imam = opts.has_imam;
    return this.api.get<{ items: any[]; total: number; page: number; page_size: number }>('/api/v1/masjids/imams', params);
  }

  updateImam(masjidId: string, payload: { imam_name?: string; imam_email?: string; imam_phone?: string }) {
    return this.api.patch<any>(`/api/v1/masjids/${masjidId}/imam`, payload);
  }
}
