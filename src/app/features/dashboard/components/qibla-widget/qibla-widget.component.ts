import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DecimalPipe, NgIf } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

const KAABA = { lat: 21.4225, lng: 39.8262 };

function toRad(v: number) {
  return (v * Math.PI) / 180;
}

function toDeg(v: number) {
  return (v * 180) / Math.PI;
}

function bearingToKaaba(lat: number, lng: number) {
  const φ1 = toRad(lat);
  const φ2 = toRad(KAABA.lat);
  const Δλ = toRad(KAABA.lng - lng);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const θ = Math.atan2(y, x);
  return (toDeg(θ) + 360) % 360;
}

@Component({
  selector: 'app-qibla-widget',
  standalone: true,
  imports: [NgIf, DecimalPipe, TranslateModule],
  templateUrl: './qibla-widget.component.html',
  styleUrl: './qibla-widget.component.scss',
})
export class QiblaWidgetComponent implements OnInit, OnChanges, OnDestroy {
  @Input() latLng: { lat: number; lng: number } | null = null;

  supported = false;
  permissionNeeded = false;
  permissionGranted = false;
  heading: number | null = null;
  qibla: number | null = null;
  private handler?: (e: DeviceOrientationEvent) => void;

  ngOnInit(): void {
    this.recomputeQibla();
    this.supported = 'DeviceOrientationEvent' in window;

    const anyDOE: any = (window as any).DeviceOrientationEvent;
    this.permissionNeeded = !!(anyDOE && typeof anyDOE.requestPermission === 'function');
    this.permissionGranted = !this.permissionNeeded;

    this.handler = (e: DeviceOrientationEvent) => {
      const anyEvent: any = e as any;
      let h: number | null = null;

      // iOS Safari provides webkitCompassHeading when available (0..360, clockwise from North)
      if (typeof anyEvent.webkitCompassHeading === 'number') {
        h = anyEvent.webkitCompassHeading;
      } else if (typeof e.alpha === 'number') {
        // Convert alpha (clockwise from device) to a compass-like heading
        h = (360 - e.alpha) % 360;
      }

      if (h === null || Number.isNaN(h)) return;
      this.heading = h;
    };

    if (this.permissionGranted) this.startListeners();
  }

  ngOnChanges(_: SimpleChanges): void {
    this.recomputeQibla();
  }

  ngOnDestroy(): void {
    this.stopListeners();
  }

  async enableCompass() {
    const anyDOE: any = (window as any).DeviceOrientationEvent;
    if (anyDOE && typeof anyDOE.requestPermission === 'function') {
      try {
        const res = await anyDOE.requestPermission();
        if (res === 'granted') {
          this.permissionGranted = true;
          this.startListeners();
        }
      } catch {
        // ignore
      }
    } else {
      this.permissionGranted = true;
      this.startListeners();
    }
  }

  private startListeners() {
    if (!this.handler) return;
    window.addEventListener('deviceorientationabsolute', this.handler as any, true);
    window.addEventListener('deviceorientation', this.handler as any, true);
  }

  private stopListeners() {
    if (!this.handler) return;
    window.removeEventListener('deviceorientationabsolute', this.handler as any, true);
    window.removeEventListener('deviceorientation', this.handler as any, true);
  }

  private recomputeQibla() {
    if (!this.latLng) {
      this.qibla = null;
      return;
    }
    this.qibla = bearingToKaaba(this.latLng.lat, this.latLng.lng);
  }

  get needleRotation(): string {
    if (this.qibla === null) return 'rotate(0deg)';
    const relative = this.heading === null ? this.qibla : (this.qibla - this.heading + 360) % 360;
    return `translate(-50%, -100%) rotate(${relative}deg)`;
  }
}
