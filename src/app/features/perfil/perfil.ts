import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs';

import { IdentidadeAutenticada } from '../../core/auth/identidade-autenticada';
import { Usuario } from '../../shared/models/usuario.model';

@Component({
  selector: 'app-perfil',
  imports: [
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss'
})
export class Perfil implements OnInit {
  private readonly identidade = inject(IdentidadeAutenticada);
  private readonly destroyRef = inject(DestroyRef);

  readonly usuario = signal<Usuario | null>(null);
  readonly carregando = signal(true);
  readonly erro = signal('');

  ngOnInit(): void {
    this.carregarPerfil();
  }

  carregarPerfil(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.usuario.set(null);

    this.identidade.obterUsuario()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.carregando.set(false))
      )
      .subscribe({
        next: usuario => this.usuario.set(usuario),
        error: erro => this.erro.set(this.obterMensagemErro(erro))
      });
  }

  private obterMensagemErro(erro: unknown): string {
    if (erro instanceof HttpErrorResponse) {
      switch (erro.status) {
        case 401:
          return 'Sua sessão não está autenticada.';
        case 403:
          return 'Você não possui acesso a este recurso.';
        case 404:
          return 'Sua identidade não está cadastrada no sistema.';
      }
    }

    return 'Não foi possível carregar o perfil.';
  }
}
