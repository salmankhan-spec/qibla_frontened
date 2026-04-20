import { Injectable } from '@angular/core';

import { ApiClient } from './api-client.service';

export interface PrayerTimings {
  fajr?: string;
  dhuhr?: string;
  asr?: string;
  maghrib?: string;
  isha?: string;
  jumma?: string;
  updated_at?: string;
}

export interface MasjidPublic {
  id: string;
  name: string;
  address: string;
  area_name?: string;
  city?: string;
  state?: string;
  country?: string;
  lat: number;
  lng: number;
  qibla_bearing?: number;
  photos: string[];
  is_verified: boolean;
  updated_at?: string;
  distance_km?: number;
  timings?: PrayerTimings;
}

@Injectable({ providedIn: 'root' })
export class MasjidService {
  constructor(private api: ApiClient) {}

  nearby(lat: number, lng: number, radiusKm = 2) {
    return this.api.get<MasjidPublic[]>('/api/v1/masjids/nearby', { lat, lng, radius_km: radiusKm });
  }

  getById(id: string) {
    return this.api.get<MasjidPublic>(`/api/v1/masjids/${id}`);
  }
}

