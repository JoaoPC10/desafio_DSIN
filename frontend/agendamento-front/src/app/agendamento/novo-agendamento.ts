import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { mensagemErro } from '../core/api';
import { AgendamentoService, SERVICOS, comSegundos, dataISO } from '../core/agendamento.service';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-novo-agendamento',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './novo-agendamento.html',
  styleUrl: './novo-agendamento.scss',
})
export class NovoAgendamento {
  private fb = inject(FormBuilder);
  private api = inject(AgendamentoService);
  private auth = inject(AuthService);

  admin = computed(() => this.auth.role() === 'ADMIN');
  servicos = SERVICOS;

  form = this.fb.nonNullable.group({
    cliente: [''],
    servico: ['', Validators.required],
    dataHora: ['', Validators.required],
    telefone: ['', [Validators.required, Validators.pattern(/^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/)]],
  });
  carregando = signal(false);
  erro = signal('');
  sucesso = signal('');

  
  diasNoMes = signal<string[]>([]);
  diaEscolhido = signal('');
  mostrarAviso = computed(() => this.diasNoMes().length > 0 && !this.diasNoMes().includes(this.diaEscolhido()));

  private mesCarregado = '';
  private sub?: Subscription;

  constructor() {
    
    if (this.admin()) {
      this.form.controls.cliente.addValidators(Validators.required);
    } else {
      
      this.form.controls.dataHora.valueChanges
        .pipe(takeUntilDestroyed())
        .subscribe((valor) => this.verificarMes(valor));
    }
  }

  
  private verificarMes(valor: string): void {
    this.diaEscolhido.set(valor.slice(0, 10));
    if (!valor) {
      this.mesCarregado = '';
      this.diasNoMes.set([]);
      return;
    }
    const chave = valor.slice(0, 7); 
    if (chave === this.mesCarregado) return;
    this.mesCarregado = chave;

    const [ano, mes] = chave.split('-').map(Number);
    this.sub?.unsubscribe();
    this.sub = this.api.listarPeriodo(new Date(ano, mes - 1, 1), new Date(ano, mes, 0)).subscribe({
      next: (lista) => {
        const hoje = dataISO(new Date());
        const dias = new Set(lista.map((a) => a.dataHoraAgendamento.slice(0, 10)));
        this.diasNoMes.set([...dias].filter((d) => d >= hoje).sort());
      },
      error: () => this.diasNoMes.set([]), 
    });
  }

  
  usarDia(dia: string): void {
    const atual = this.form.controls.dataHora.value;
    const hora = atual.length >= 16 ? atual.slice(11, 16) : '09:00';
    this.form.controls.dataHora.setValue(`${dia}T${hora}`);
  }

  invalido(campo: 'cliente' | 'servico' | 'dataHora' | 'telefone'): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.carregando.set(true);
    this.erro.set('');
    this.sucesso.set('');

    this.api
      .criar({
        servico: v.servico,
        dataHoraAgendamento: comSegundos(v.dataHora),
        cliente: this.admin() ? v.cliente.trim() : this.auth.nome(),
        telefoneCliente: v.telefone.replace(/\D/g, ''),
      })
      .subscribe({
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
