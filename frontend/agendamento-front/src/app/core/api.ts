import { HttpErrorResponse } from '@angular/common/http';

export const API_URL = 'http://localhost:8080';

/** Traduz o erro HTTP numa mensagem para o usuário. */
export function mensagemErro(e: HttpErrorResponse, padrao: string): string {
  if (e.status === 0) return 'Não foi possível conectar à API. Confira se ela está no ar.';
  if (e.status === 401 || e.status === 403) return padrao;
  return e.error?.message || padrao;
}
