import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { API_URL, mensagemErro } from '../core/api';
import { AuthService } from '../core/auth.service';

const SERVICOS = [
  { valor: 'CORTE', nome: 'Corte' },
  { valor: 'ESCOVA', nome: 'Escova' },
  { valor: 'COLORACAO', nome: 'Coloração' },
  { valor: 'HIDRATACAO', nome: 'Hidratação' },
  { valor: 'MANICURE', nome: 'Manicure' },
];

@Component({
  selector: 'app-novo-agendamento',
  imports: [ReactiveFormsModule],
  template: `
    <main class="pagina">
      <header class="topo">
        <h1>Cabeleleila</h1>
        <div class="usuario">
          <span>Olá, {{ auth.nome() }}</span>
          <button class="btn sec" type="button" (click)="auth.sair()">Sair</button>
        </div>
      </header>

      <section class="painel">
        <h2>Novo agendamento</h2>
        <p class="nota">
          Você pode alterar ou cancelar até 2 dias antes do atendimento. Depois disso, é preciso
          ligar para o salão.
        </p>

        <form [formGroup]="form" (ngSubmit)="salvar()" novalidate>
          <label for="servico">Serviço</label>
          <select id="servico" formControlName="servico">
            <option value="" disabled>Escolha um serviço</option>
            @for (s of servicos; track s.valor) {
              <option [value]="s.valor">{{ s.nome }}</option>
            }
          </select>
          @if (invalido('servico')) { <small class="erro">Escolha um serviço.</small> }

          <label for="dataHora">Dia e horário</label>
          <input id="dataHora" type="datetime-local" formControlName="dataHora" />
          @if (invalido('dataHora')) { <small class="erro">Informe o dia e o horário.</small> }

          <label for="telefone">Telefone para contato</label>
          <input id="telefone" type="tel" formControlName="telefone" placeholder="(61) 99999-9999" />
          @if (invalido('telefone')) { <small class="erro">Informe o telefone com DDD.</small> }

          @if (erro()) { <p class="alerta" role="alert">{{ erro() }}</p> }
          @if (sucesso()) { <p class="alerta ok" role="status">{{ sucesso() }}</p> }

          <button class="btn" type="submit" [disabled]="carregando()">
            {{ carregando() ? 'Agendando…' : 'Agendar' }}
          </button>
        </form>
      </section>
    </main>
  `,
})
export class NovoAgendamento {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  auth = inject(AuthService);

  servicos = SERVICOS;
  form = this.fb.nonNullable.group({
    servico: ['', Validators.required],
    dataHora: ['', Validators.required],
    telefone: ['', [Validators.required, Validators.pattern(/^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/)]],
  });
  carregando = signal(false);
  erro = signal('');
  sucesso = signal('');

  invalido(campo: 'servico' | 'dataHora' | 'telefone'): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const corpo = {
      servico: v.servico,
      dataHoraAgendamento: v.dataHora.length === 16 ? v.dataHora + ':00' : v.dataHora,
      cliente: this.auth.nome(),
      telefoneCliente: v.telefone.replace(/\D/g, ''),
    };

    this.carregando.set(true);
    this.erro.set('');
    this.sucesso.set('');
    this.http.post<{ id: number }>(`${API_URL}/agendamentos`, corpo).subscribe({
      next: (res) => {
        this.carregando.set(false);
        this.sucesso.set(`Agendamento confirmado (nº ${res.id}).`);
        this.form.reset();
      },
      error: (e) => {
        this.carregando.set(false);
        this.erro.set(mensagemErro(e, 'Não foi possível agendar.'));
      },
    });
  }
}
