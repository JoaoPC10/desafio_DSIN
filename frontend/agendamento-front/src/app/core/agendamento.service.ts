import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, from, map, mergeMap, toArray } from 'rxjs';
import { API_URL } from './api';

export interface AgendamentoResponse {
  id: number;
  servico: string;
  dataHoraAgendamento: string;
  cliente: string;
  telefoneCliente: string;
  dataInsercao: string | null;
}

export interface AgendamentoRequest {
  servico: string;
  dataHoraAgendamento: string;
  cliente: string;
  telefoneCliente: string;
}


export const SERVICOS = [
  { valor: 'CORTE', nome: 'Corte' },
  { valor: 'ESCOVA', nome: 'Escova' },
  { valor: 'COLORACAO', nome: 'Coloração' },
  { valor: 'HIDRATACAO', nome: 'Hidratação' },
  { valor: 'MANICURE', nome: 'Manicure' },
];

export const nomeServico = (valor: string) => SERVICOS.find((s) => s.valor === valor)?.nome ?? valor;


export const comSegundos = (v: string) => (v.length === 16 ? v + ':00' : v);


export const dataISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;


@Injectable({ providedIn: 'root' })
export class AgendamentoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/agendamentos`;

  
  listarDia(data: string) {
    return this.http.get<AgendamentoResponse[]>(this.url, { params: { data } });
  }

  
  listarPeriodo(inicio: Date, fim: Date): Observable<AgendamentoResponse[]> {
    const dias: string[] = [];
    for (const d = new Date(inicio); d <= fim; d.setDate(d.getDate() + 1)) dias.push(dataISO(d));
    return from(dias).pipe(
      mergeMap((dia) => this.listarDia(dia), 6),
      toArray(),
      map((listas) => listas.flat()),
    );
  }
  criar(dados: AgendamentoRequest) {
    return this.http.post<AgendamentoResponse>(this.url, dados);
  }
  alterar(id: number, dados: AgendamentoRequest) {
    return this.http.put<AgendamentoResponse>(`${this.url}?id=${id}`, dados);
  }
  /** Só o admin usa. */
  excluir(id: number) {
    return this.http.delete<void>(`${this.url}?id=${id}`);
  }
}
