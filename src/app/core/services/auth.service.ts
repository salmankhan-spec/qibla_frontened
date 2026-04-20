import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of, tap } from 'rxjs';

import { ApiClient } from './api-client.service';

export type UserRole = 'super_admin' | 'local_admin' | 'imam' | 'moazzin' | 'user';

export interface MeResponse {
  user: { id: string; email: string; full_name?: string; phone?: string; role: UserRole; scope_city?: string };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'qiblaf_token';
  me$ = new BehaviorSubject<MeResponse['user'] | null>(null);

  constructor(private api: ApiClient) {}

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  setToken(token: string | null) {
    if (!token) localStorage.removeItem(this.tokenKey);
    else localStorage.setItem(this.tokenKey, token);
  }

  login(email: string, password: string) {
    return this.api
      .post<{ access_token: string; token_type: string }>('/api/v1/auth/login', { email, password })
      .pipe(
        tap((r) => this.setToken(r.access_token)),
        map(() => true),
        catchError(() => of(false)),
      );
  }

  requestEmailOtp(email: string) {
    return this.api.post<{ ok: boolean; dev_code?: string | null }>('/api/v1/auth/request-email-otp', { email });
  }

  verifyEmailOtp(email: string, code: string) {
    return this.api
      .post<{ access_token: string; token_type: string }>('/api/v1/auth/verify-email-otp', { email, code })
      .pipe(
        tap((r) => this.setToken(r.access_token)),
        map(() => true),
        catchError(() => of(false)),
      );
  }

  loadMe() {
    if (!this.token) {
      this.me$.next(null);
      return of(null);
    }
    return this.api.get<MeResponse>('/api/v1/auth/me').pipe(
      tap((r) => this.me$.next(r.user)),
      map((r) => r.user),
      catchError(() => {
        this.setToken(null);
        this.me$.next(null);
        return of(null);
      }),
    );
  }

  logout() {
    this.setToken(null);
    this.me$.next(null);
  }
}
