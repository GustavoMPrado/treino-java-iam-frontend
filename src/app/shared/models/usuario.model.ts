export type Role = 'ADMIN' | 'GESTOR' | 'USER';

export type StatusUsuario = 'ATIVO' | 'BLOQUEADO' | 'PENDENTE';

export interface Usuario {
  nome: string;
  email: string;
  role: Role;
  status: StatusUsuario;
}
