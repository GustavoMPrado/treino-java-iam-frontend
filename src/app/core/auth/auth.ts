import { Injectable } from '@angular/core';
import Keycloak from 'keycloak-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private readonly keycloak = new Keycloak(environment.keycloak);

  initialize(): Promise<boolean> {
    return this.keycloak.init({
      onLoad: 'check-sso',
      pkceMethod: 'S256'
    });
  }

  login(): Promise<void> {
    return this.keycloak.login();
  }

  logout(): Promise<void> {
    return this.keycloak.logout({
      redirectUri: window.location.origin + '/'
    });
  }

  isAuthenticated(): boolean {
    return this.keycloak.authenticated === true;
  }

  getUsername(): string {
    return this.keycloak.tokenParsed?.['preferred_username'] ?? '';
  }

  getRoles(): string[] {
    return this.keycloak.realmAccess?.roles ?? [];
  }

  hasRole(role: string): boolean {
    return this.keycloak.hasRealmRole(role);
  }

  async getValidToken(): Promise<string | undefined> {
    if (!this.isAuthenticated()) {
      return undefined;
    }

    await this.keycloak.updateToken(30);

    return this.keycloak.token;
  }
}
