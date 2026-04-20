import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe, NgIf } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { AuthService } from '../../../core/services/auth.service';
import { I18nService } from '../../../core/services/i18n.service';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslateModule, AsyncPipe, NgIf],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit, OnDestroy {
  mobileOpen = false;
  private sub?: Subscription;

  constructor(public auth: AuthService, private i18n: I18nService, private router: Router) {}

  ngOnInit(): void {
    void this.auth.loadMe().subscribe();
    this.sub = this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.mobileOpen = false;
      this.setBodyLocked(false);
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.setBodyLocked(false);
  }

  toggleMobile() {
    this.mobileOpen = !this.mobileOpen;
    this.setBodyLocked(this.mobileOpen);
  }

  closeMobile() {
    this.mobileOpen = false;
    this.setBodyLocked(false);
  }

  setLang(lang: string) {
    this.i18n.setLanguage(lang);
  }

  logout() {
    this.auth.logout();
    this.mobileOpen = false;
    this.setBodyLocked(false);
  }

  private setBodyLocked(locked: boolean) {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = locked ? 'hidden' : '';
    document.body.style.touchAction = locked ? 'none' : '';
  }
}
