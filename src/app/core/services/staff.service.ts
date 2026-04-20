import { Injectable } from '@angular/core';

import { ApiClient } from './api-client.service';
import { MasjidPublic } from './masjid.service';

@Injectable({ providedIn: 'root' })
export class StaffService {
  constructor(private api: ApiClient) {}

  myMasjids() {
    return this.api.get<{ masjids: MasjidPublic[] }>('/api/v1/staff/masjids');
  }
}

