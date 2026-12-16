import { Routes } from '@angular/router';
import { ListaAgendamentos } from './agendamento/lista-agendamentos';
import { NovoAgendamento } from './agendamento/novo-agendamento';
import { Cadastro } from './auth/cadastro';
import { Login } from './auth/login';
import { authGuard, visitanteGuard } from './core/auth.guard';
import { Shell } from './layout/shell';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [visitanteGuard] },
  { path: 'cadastro', component: Cadastro, canActivate: [visitanteGuard] },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: 'agendamento/novo', component: NovoAgendamento },
      { path: 'agendamentos', component: ListaAgendamentos },
      { path: '', pathMatch: 'full', redirectTo: 'agendamento/novo' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
