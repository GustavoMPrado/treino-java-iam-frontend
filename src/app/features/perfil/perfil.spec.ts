import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';

import { Perfil } from './perfil';
import { IdentidadeAutenticada } from '../../core/auth/identidade-autenticada';
import { Usuario } from '../../shared/models/usuario.model';

describe('Perfil', () => {
  let fixture: ComponentFixture<Perfil>;

  const usuario: Usuario = {
    nome: 'Administrador IAM',
    email: 'iam.admin@example.com',
    role: 'ADMIN',
    status: 'ATIVO'
  };

  const obterUsuario = vi.fn<() => Observable<Usuario>>();

  beforeEach(async () => {
    obterUsuario.mockReset();
    obterUsuario.mockReturnValue(of(usuario));

    await TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [
        {
          provide: IdentidadeAutenticada,
          useValue: { obterUsuario }
        }
      ]
    }).compileComponents();
  });

  it('should display the authenticated user', () => {
    fixture = TestBed.createComponent(Perfil);
    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;

    expect(content).toContain(usuario.nome);
    expect(content).toContain(usuario.email);
    expect(content).toContain(usuario.role);
    expect(content).toContain(usuario.status);
    expect(obterUsuario).toHaveBeenCalledTimes(1);
  });

  it('should display the loading state', () => {
    obterUsuario.mockReturnValue(new Subject<Usuario>());

    fixture = TestBed.createComponent(Perfil);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
      .toContain('Carregando perfil');
  });

  it.each([
    { status: 401, mensagem: 'Sua sessão não está autenticada.' },
    { status: 403, mensagem: 'Você não possui acesso a este recurso.' },
    { status: 404, mensagem: 'Sua identidade não está cadastrada no sistema.' }
  ])('should handle HTTP error $status', ({ status, mensagem }) => {
    obterUsuario.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status }))
    );

    fixture = TestBed.createComponent(Perfil);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(mensagem);
    expect(fixture.componentInstance.carregando()).toBe(false);
  });

  it('should retry loading the profile', () => {
    obterUsuario.mockReturnValueOnce(
      throwError(() => new Error('Request failed'))
    );

    fixture = TestBed.createComponent(Perfil);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button');
    button.click();

    fixture.detectChanges();

    expect(obterUsuario).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain(usuario.nome);
  });
});
