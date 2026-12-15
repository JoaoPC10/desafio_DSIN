import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { mensagemErro } from '../core/api';
import { AuthService } from '../core/auth.service';

const senhasIguais: ValidatorFn = (g) =>
  g.get('senha')?.value === g.get('confirmar')?.value ? null : { senhasDiferentes: true };

@Component({
  selector: 'app-cadastro',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth">
      <aside class="marca">
        <h1>Cabeleleila</h1>
        <p>Crie sua conta para agendar e acompanhar seus atendimentos.</p>
      </aside>

      <section class="cartao">
        <h2>Criar conta</h2>
        <form [formGroup]="form" (ngSubmit)="cadastrar()" novalidate>
          <label for="nome">Nome</label>
          <input id="nome" formControlName="nome" autocomplete="name" />
          @if (invalido('nome')) { <small class="erro">Informe seu nome.</small> }

          <label for="email">E-mail</label>
          <input id="email" type="email" formControlName="email" autocomplete="email" />
          @if (invalido('email')) { <small class="erro">Informe um e-mail válido.</small> }

          <label for="telefone">Telefone</label>
          <input id="telefone" type="tel" formControlName="telefone" placeholder="(61) 99999-9999" autocomplete="tel" />
          @if (invalido('telefone')) { <small class="erro">Informe o telefone com DDD.</small> }

          <label for="senha">Senha</label>
          <input id="senha" type="password" formControlName="senha" autocomplete="new-password" />
          @if (invalido('senha')) { <small class="erro">A senha precisa de pelo menos 6 caracteres.</small> }

          <label for="confirmar">Confirmar senha</label>
          <input id="confirmar" type="password" formControlName="confirmar" autocomplete="new-password" />
          @if (form.hasError('senhasDiferentes') && form.controls.confirmar.touched) {
            <small class="erro">As senhas não são iguais.</small>
          }

          @if (erro()) { <p class="alerta" role="alert">{{ erro() }}</p> }

          <button class="btn" type="submit" [disabled]="carregando()">
            {{ carregando() ? 'Criando conta…' : 'Criar conta' }}
          </button>
        </form>
        <p class="rodape-form">Já tem conta? <a routerLink="/login">Entrar</a></p>
      </section>
    </main>
  `,
})
export class Cadastro {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.nonNullable.group(
    {
      nome: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefone: ['', [Validators.required, Validators.pattern(/^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/)]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmar: ['', Validators.required],
    },
    { validators: senhasIguais },
  );
  carregando = signal(false);
  erro = signal('');

  invalido(campo: 'nome' | 'email' | 'telefone' | 'senha'): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }

  cadastrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { confirmar, ...dados } = this.form.getRawValue();
    this.carregando.set(true);
    this.erro.set('');
    this.auth.registrar({ ...dados, telefone: dados.telefone.replace(/\D/g, '') }).subscribe({
      next: () => this.router.navigate(['/agendamento/novo']),
      error: (e) => {
        this.carregando.set(false);
        this.erro.set(mensagemErro(e, 'Não foi possível criar a conta.'));
      },
    });
  }
}
