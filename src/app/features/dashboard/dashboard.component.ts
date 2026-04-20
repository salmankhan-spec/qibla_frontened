import { Component, OnInit } from '@angular/core';
import { AsyncPipe, NgIf, NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { GeolocationService } from '../../core/services/geolocation.service';
import { MasjidPublic, MasjidService } from '../../core/services/masjid.service';
import { QiblaWidgetComponent } from './components/qibla-widget/qibla-widget.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, TranslateModule, QiblaWidgetComponent, LoaderComponent, AsyncPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  loading = true;
  locationError = false;
  masjids: MasjidPublic[] = [];
  latLng: { lat: number; lng: number } | null = null;

  constructor(private geo: GeolocationService, private masjidApi: MasjidService) {}

  async ngOnInit() {
    try {
      this.latLng = await this.geo.getCurrentPosition();
      this.masjidApi.nearby(this.latLng.lat, this.latLng.lng).subscribe({
        next: (r) => (this.masjids = r),
        error: () => (this.locationError = true),
        complete: () => (this.loading = false),
      });
    } catch {
      this.locationError = true;
      this.loading = false;
    }
  }
}

