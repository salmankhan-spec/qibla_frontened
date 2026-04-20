import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService, UserRole } from '../services/auth.service';

export function requireRoles(roles: UserRole[], redirectTo: string = '/login'): CanActivateFn {
  return async () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (!auth.me$.value) {
      await firstValueFrom(auth.loadMe());
    }

    const me = auth.me$.value;
    if (!me) return router.parseUrl(redirectTo);
    if (!roles.includes(me.role)) return router.parseUrl('/');
    return true;
  };
}
