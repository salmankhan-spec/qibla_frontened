import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription, interval } from 'rxjs';

import { MasjidPublic, MasjidService } from '../../core/services/masjid.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

function minutesSince(dateIso?: string) {
  if (!dateIso) return null;
  const ms = Date.now() - new Date(dateIso).getTime();
  return Math.floor(ms / 60000);
}

@Component({
  selector: 'app-masjid-details',
  standalone: true,
  imports: [NgIf, NgFor, TranslateModule, LoaderComponent, DatePipe],
  templateUrl: './masjid-details.component.html',
  styleUrl: './masjid-details.component.scss',
})
export class MasjidDetailsComponent implements OnInit, OnDestroy {
  loading = true;
  masjid: MasjidPublic | null = null;
  nextPrayerLabel: string | null = null;
  nextPrayerCountdown = '';

  private tickSub?: Subscription;

  constructor(private route: ActivatedRoute, private api: MasjidService) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.api.getById(id).subscribe({
      next: (m) => {
        this.masjid = m;
        this.recomputeNextPrayer();
        this.tickSub = interval(1000).subscribe(() => this.recomputeNextPrayer());
      },
      complete: () => (this.loading = false),
      error: () => (this.loading = false),
    });
  }

  ngOnDestroy(): void {
    this.tickSub?.unsubscribe();
  }

  get staleTimings(): boolean {
    const mins = minutesSince(this.masjid?.timings?.updated_at);
    if (mins === null) return true;
    return mins > 30 * 24 * 60;
  }

  private recomputeNextPrayer() {
    if (!this.masjid?.timings) return;
    const t = this.masjid.timings;
    const items: Array<{ key: string; value?: string }> = [
      { key: 'Fajr', value: t.fajr },
      { key: 'Dhuhr', value: t.dhuhr },
      { key: 'Asr', value: t.asr },
      { key: 'Maghrib', value: t.maghrib },
      { key: 'Isha', value: t.isha },
    ];
    const now = new Date();
    const upcoming = items
      .map((p) => {
        if (!p.value) return null;
        const [hh, mm] = p.value.split(':').map((x) => parseInt(x, 10));
        const when = new Date(now);
        when.setHours(hh, mm, 0, 0);
        return { key: p.key, when };
      })
      .filter(Boolean) as Array<{ key: string; when: Date }>;

    let next = upcoming.find((x) => x.when.getTime() > now.getTime());
    if (!next && upcoming.length) {
      next = { key: upcoming[0].key, when: new Date(upcoming[0].when.getTime() + 24 * 60 * 60 * 1000) };
    }
    if (!next) return;
    const delta = Math.max(0, Math.floor((next.when.getTime() - now.getTime()) / 1000));
    const h = Math.floor(delta / 3600);
    const m = Math.floor((delta % 3600) / 60);
    const s = delta % 60;
    this.nextPrayerLabel = next.key;
    this.nextPrayerCountdown = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s
      .toString()
      .padStart(2, '0')}`;
  }
}

