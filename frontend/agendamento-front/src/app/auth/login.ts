import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { mensagemErro } from '../core/api';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth">
      <aside class="marca">
        <h1>Cabeleleila</h1>
        <p>Escolha o serviço, o dia e o horário. Sem ligação e sem espera.</p>
      </aside>

      <section class="cartao">
        <h2>Entrar</h2>
        <form [formGroup]="form" (ngSubmit)="entrar()" novalidate>
          <label for="email">E-mail</label>
          <input id="email" type="email" formControlName="email" autocomplete="email" />
          @if (invalido('email')) { <small class="erro">Informe um e-mail válido.</small> }

          <label for="senha">Senha</label>
          <input id="senha" type="password" formControlName="senha" autocomplete="current-password" />
          @if (invalido('senha')) { <small class="erro">Informe a senha.</small> }

          @if (erro()) { <p class="alerta" role="alert">{{ erro() }}</p> }

          <button class="btn" type="submit" [disabled]="carregando()">
            {{ carregando() ? 'Entrando…' : 'Entrar' }}
          </button>
        </form>
        <p class="rodape-form">Ainda não tem conta? <a routerLink="/cadastro">Criar conta</a></p>
      </section>
    </main>
  `,
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', Validators.required],
  });
  carregando = signal(false);
  erro = signal('');

  invalido(campo: 'email' | 'senha'): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }

  entrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.carregando.set(true);
    this.erro.set('');
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/agendamento/novo']),
      error: (e) => {
        this.carregando.set(false);
        this.erro.set(mensagemErro(e, 'E-mail ou senha incorretos.'));
      },
    });
  }
}
