import { Injectable } from '@angular/core';

import { ApiClient } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private api: ApiClient) {}

  addFavorite(masjidId: string) {
    return this.api.post<{ ok: boolean }>('/api/v1/users/me/favorites', { masjid_id: masjidId });
  }

  removeFavorite(masjidId: string) {
    return this.api.delete<{ ok: boolean }>(`/api/v1/users/me/favorites/${masjidId}`);
  }
}

