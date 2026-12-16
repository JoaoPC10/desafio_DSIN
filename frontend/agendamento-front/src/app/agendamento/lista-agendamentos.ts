import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { mensagemErro } from '../core/api';
import {
  AgendamentoResponse, AgendamentoService, SERVICOS, comSegundos, nomeServico,
} from '../core/agendamento.service';
import { AuthService } from '../core/auth.service';

const DIAS_ANTECEDENCIA = 2;

@Component({
  selector: 'app-lista-agendamentos',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './lista-agendamentos.html',
  styleUrl: './lista-agendamentos.scss',
})
export class ListaAgendamentos implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(AgendamentoService);
  private auth = inject(AuthService);

  admin = computed(() => this.auth.role() === 'ADMIN');
  servicos = SERVICOS;
  nome = nomeServico;

  itens = signal<AgendamentoResponse[]>([]);
  carregando = signal(true);
  erro = signal('');
  mensagem = signal('');
  abertoId = signal<number | null>(null);
  editandoId = signal<number | null>(null);
  salvando = signal(false);
  erroEdicao = signal('');

  
  mes = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  rotuloMes = computed(() => this.mes().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }));
  private sub?: Subscription;

  form = this.fb.nonNullable.group({
    cliente: ['', Validators.required],
    servico: ['', Validators.required],
    dataHora: ['', Validators.required],
    telefone: ['', [Validators.required, Validators.pattern(/^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/)]],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    const inicio = this.mes();
    const fim = new Date(inicio.getFullYear(), inicio.getMonth() + 1, 0);
    this.sub?.unsubscribe(); // evita resposta antiga sobrescrever a do mês atual
    this.sub = this.api.listarPeriodo(inicio, fim).subscribe({
      next: (lista) => {
        // mais recentes primeiro, como um histórico
        this.itens.set([...lista].sort((a, b) => b.dataHoraAgendamento.localeCompare(a.dataHoraAgendamento)));
        this.carregando.set(false);
      },
      error: (e) => {
        this.carregando.set(false);
        this.erro.set(mensagemErro(e, 'Não foi possível carregar os agendamentos.'));
      },
    });
  }

  mudarMes(delta: number): void {
    const m = this.mes();
    this.mes.set(new Date(m.getFullYear(), m.getMonth() + delta, 1));
    this.abertoId.set(null);
    this.editandoId.set(null);
    this.mensagem.set('');
    this.carregar();
  }

  concluido(a: AgendamentoResponse): boolean {
    return new Date(a.dataHoraAgendamento) < new Date();
  }

 
  pode(a: AgendamentoResponse): boolean {
    if (this.admin()) return true;
    const limite = new Date(a.dataHoraAgendamento);
    limite.setDate(limite.getDate() - DIAS_ANTECEDENCIA);
    return new Date() <= limite;
  }

  invalido(campo: 'cliente' | 'servico' | 'dataHora' | 'telefone'): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }

  alternar(id: number): void {
    this.abertoId.set(this.abertoId() === id ? null : id);
    this.editandoId.set(null);
    this.erroEdicao.set('');
  }

  iniciarEdicao(a: AgendamentoResponse): void {
    this.abertoId.set(a.id);
    this.editandoId.set(a.id);
    this.erroEdicao.set('');
    this.mensagem.set('');
    this.form.setValue({
      cliente: a.cliente,
      servico: a.servico,
      dataHora: a.dataHoraAgendamento.slice(0, 16),
      telefone: a.telefoneCliente ?? '',
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
  }

  salvar(a: AgendamentoResponse): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.salvando.set(true);
    this.erroEdicao.set('');
    this.api
      .alterar(a.id, {
        servico: v.servico,
        dataHoraAgendamento: comSegundos(v.dataHora),
        cliente: this.admin() ? v.cliente.trim() : a.cliente,
        telefoneCliente: v.telefone.replace(/\D/g, ''),
      })
      .subscribe({
        next: () => {
          this.salvando.set(false);
          this.editandoId.set(null);
          this.mensagem.set('Agendamento alterado.');
          this.carregar();
        },
        error: (e) => {
          this.salvando.set(false);
          this.erroEdicao.set(mensagemErro(e, 'Não foi possível alterar.'));
        },
      });
  }

  excluir(a: AgendamentoResponse): void {
    const quando = a.dataHoraAgendamento.slice(0, 16).replace('T', ' ');
    if (!confirm(`Excluir o agendamento de ${a.cliente} em ${quando}?`)) return;
    this.mensagem.set('');
    this.api.excluir(a.id).subscribe({
      next: () => {
        this.itens.update((l) => l.filter((x) => x.id !== a.id));
        this.mensagem.set('Agendamento excluído.');
      },
      error: (e) => this.erro.set(mensagemErro(e, 'Não foi possível excluir.')),
    });
  }
}
