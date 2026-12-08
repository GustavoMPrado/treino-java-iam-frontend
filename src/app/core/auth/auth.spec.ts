import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Auth } from './auth';

const keycloakMock = vi.hoisted(() => ({
  init: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  updateToken: vi.fn(),
  hasRealmRole: vi.fn(),
  authenticated: false,
  token: 'test-token',
  tokenParsed: {
    preferred_username: 'iam.admin'
  },
  realmAccess: {
    roles: ['ADMIN']
  }
}));

vi.mock('keycloak-js', () => ({
  default: function () {
    return keycloakMock;
  }
}));

describe('Auth', () => {
  let service: Auth;

  beforeEach(() => {
    vi.resetAllMocks();

    keycloakMock.authenticated = false;
    keycloakMock.token = 'test-token';

    keycloakMock.init.mockResolvedValue(true);
    keycloakMock.login.mockResolvedValue(undefined);
    keycloakMock.logout.mockResolvedValue(undefined);
    keycloakMock.updateToken.mockResolvedValue(true);

    TestBed.configureTestingModule({});

    service = TestBed.inject(Auth);
  });

  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize Keycloak with PKCE', async () => {
    await service.initialize();

    expect(keycloakMock.init).toHaveBeenCalledWith({
      onLoad: 'check-sso',
      pkceMethod: 'S256'
    });
  });

  it('should initiate login', async () => {
    await service.login();

    expect(keycloakMock.login).toHaveBeenCalledTimes(1);
  });

  it('should terminate the session', async () => {
    await service.logout();

    expect(keycloakMock.logout).toHaveBeenCalledWith({
      redirectUri: window.location.origin + '/'
    });
  });

  it('should identify an authenticated session', () => {
    keycloakMock.authenticated = true;

    expect(service.isAuthenticated()).toBe(true);
  });

  it('should identify an unauthenticated session', () => {
    expect(service.isAuthenticated()).toBe(false);
  });

  it('should return the username', () => {
    expect(service.getUsername()).toBe('iam.admin');
  });

  it('should return the user roles', () => {
    expect(service.getRoles()).toEqual(['ADMIN']);
  });

  it('should verify a specific role', () => {
    keycloakMock.hasRealmRole.mockReturnValue(true);

    expect(service.hasRole('ADMIN')).toBe(true);
    expect(keycloakMock.hasRealmRole).toHaveBeenCalledWith('ADMIN');
  });

  it('should refresh and return the access token', async () => {
    keycloakMock.authenticated = true;

    keycloakMock.updateToken.mockImplementation(async () => {
      keycloakMock.token = 'refreshed-token';
      return true;
    });

    const token = await service.getValidToken();

    expect(keycloakMock.updateToken).toHaveBeenCalledWith(30);
    expect(token).toBe('refreshed-token');
  });

  it('should not return a token when unauthenticated', async () => {
    expect(await service.getValidToken()).toBeUndefined();
    expect(keycloakMock.updateToken).not.toHaveBeenCalled();
  });
});
