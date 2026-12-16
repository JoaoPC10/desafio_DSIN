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
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.scss',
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
