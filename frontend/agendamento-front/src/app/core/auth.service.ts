import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, switchMap, tap } from 'rxjs';
import { API_URL } from './api';

export type Role = 'USER' | 'ADMIN';

export interface LoginRequest { email: string; senha: string; }
export interface RegisterRequest { nome: string; email: string; telefone: string; senha: string; }
export interface AuthResponse { token: string; nome: string; role: Role; }

const CHAVE = 'cabeleleila.sessao';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private sessao = signal<AuthResponse | null>(this.lerSessao());

  readonly logado = computed(() => this.sessao() !== null);
  readonly nome = computed(() => this.sessao()?.nome ?? '');
  readonly role = computed(() => this.sessao()?.role ?? null);

  get token(): string | null {
    return this.sessao()?.token ?? null;
  }

  login(dados: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, dados).pipe(
      tap((res) => {
        localStorage.setItem(CHAVE, JSON.stringify(res));
        this.sessao.set(res);
      }),
    );
  }

  /** Cadastra e já entra com as mesmas credenciais. */
  registrar(dados: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<void>(`${API_URL}/auth/register`, dados)
      .pipe(switchMap(() => this.login({ email: dados.email, senha: dados.senha })));
  }

  sair(): void {
    localStorage.removeItem(CHAVE);
    this.sessao.set(null);
    this.router.navigate(['/login']);
  }

  private lerSessao(): AuthResponse | null {
    try {
      const texto = localStorage.getItem(CHAVE);
      return texto ? (JSON.parse(texto) as AuthResponse) : null;
    } catch {
      return null;
    }
  }
}
