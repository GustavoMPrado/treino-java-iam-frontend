import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, switchMap, throwError } from 'rxjs';

import { Auth } from '../auth/auth';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(`${environment.apiUrl}/`)) {
    return next(request);
  }

  const auth = inject(Auth);

  return defer(() => auth.getValidToken()).pipe(
    switchMap(token => {
      if (!token) {
        return throwError(() => new Error('Token de acesso indisponível.'));
      }

      const authenticatedRequest = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });

      return next(authenticatedRequest);
    })
  );
};
