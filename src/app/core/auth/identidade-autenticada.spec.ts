import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { IdentidadeAutenticada } from './identidade-autenticada';
import { Usuario } from '../../shared/models/usuario.model';

describe('IdentidadeAutenticada', () => {
  let service: IdentidadeAutenticada;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(IdentidadeAutenticada);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should retrieve the authenticated user', async () => {
    const usuario: Usuario = {
      nome: 'Administrador IAM',
      email: 'iam.admin@example.com',
      role: 'ADMIN',
      status: 'ATIVO'
    };

    const response = firstValueFrom(service.obterUsuario());

    const request = httpTesting.expectOne('/api/usuarios/me');

    expect(request.request.method).toBe('GET');

    request.flush(usuario);

    expect(await response).toEqual(usuario);
  });

  it.each([
    { status: 401, statusText: 'Unauthorized' },
    { status: 403, statusText: 'Forbidden' },
    { status: 404, statusText: 'Not Found' }
  ])('should propagate HTTP error $status', async (error) => {
    const response = firstValueFrom(service.obterUsuario());

    const request = httpTesting.expectOne('/api/usuarios/me');

    request.flush(null, error);

    await expect(response).rejects.toMatchObject({
      status: error.status
    });
  });
});
