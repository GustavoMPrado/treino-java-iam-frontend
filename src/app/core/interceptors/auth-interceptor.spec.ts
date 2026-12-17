import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';

import { authInterceptor } from './auth-interceptor';
import { Auth } from '../auth/auth';

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  const getValidToken = vi.fn<() => Promise<string | undefined>>();

  beforeEach(() => {
    getValidToken.mockReset();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        {
          provide: Auth,
          useValue: { getValidToken }
        }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should add the authorization header to API requests', async () => {
    getValidToken.mockResolvedValue('test-token');

    const response = firstValueFrom(http.get('/api/usuarios/me'));

    await Promise.resolve();

    const request = httpTesting.expectOne('/api/usuarios/me');

    expect(request.request.headers.get('Authorization'))
      .toBe('Bearer test-token');

    request.flush({});

    await response;
  });

  it('should not send tokens to external services', async () => {
    const url = 'https://example.com/api/usuarios';

    const response = firstValueFrom(http.get(url));

    const request = httpTesting.expectOne(url);

    expect(request.request.headers.has('Authorization')).toBe(false);
    expect(getValidToken).not.toHaveBeenCalled();

    request.flush({});

    await response;
  });

  it('should not add tokens to non-API requests', async () => {
    const response = firstValueFrom(http.get('/assets/config.json'));

    const request = httpTesting.expectOne('/assets/config.json');

    expect(request.request.headers.has('Authorization')).toBe(false);
    expect(getValidToken).not.toHaveBeenCalled();

    request.flush({});

    await response;
  });

  it('should reject API requests when no token is available', async () => {
    getValidToken.mockResolvedValue(undefined);

    await expect(
      firstValueFrom(http.get('/api/usuarios/me'))
    ).rejects.toThrow('Token de acesso indisponível.');

    httpTesting.expectNone('/api/usuarios/me');
  });

  it('should reject API requests when token refresh fails', async () => {
    getValidToken.mockRejectedValue(new Error('Token refresh failed'));

    await expect(
      firstValueFrom(http.get('/api/usuarios/me'))
    ).rejects.toThrow('Token refresh failed');

    httpTesting.expectNone('/api/usuarios/me');
  });
});
