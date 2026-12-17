import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Usuario } from '../../shared/models/usuario.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class IdentidadeAutenticada {
  private readonly http = inject(HttpClient);

  obterUsuario(): Observable<Usuario> {
    return this.http.get<Usuario>(
      `${environment.apiUrl}/usuarios/me`
    );
  }
}
