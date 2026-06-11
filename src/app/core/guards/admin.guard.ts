import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../../services/auth';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login'], {
      queryParams: { returnUrl: '/admin' },
    });
  }

  if (authService.isAdmin()) {
    return true;
  }

  return authService.refreshCurrentUser().pipe(
    map(user => user.is_staff ? true : router.createUrlTree(['/my-courses'])),
    catchError(() => of(router.createUrlTree(['/login']))),
  );
};
