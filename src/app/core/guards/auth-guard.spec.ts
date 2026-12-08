import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  provideRouter
} from '@angular/router';
import { vi } from 'vitest';
import { authGuard } from './auth-guard';
import { Auth } from '../auth/auth';

describe('authGuard', () => {
  const authMock = {
    isAuthenticated: vi.fn()
  };

  beforeEach(() => {
    vi.resetAllMocks();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: authMock }
      ]
    });
  });

  it('should allow access when authenticated', () => {
    authMock.isAuthenticated.mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot
      )
    );

    expect(result).toBe(true);
  });

  it('should redirect to login when not authenticated', () => {
    authMock.isAuthenticated.mockReturnValue(false);

    const router = TestBed.inject(Router);

    const result = TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot
      )
    );

    expect(result).toEqual(router.createUrlTree(['/login']));
  });
});
