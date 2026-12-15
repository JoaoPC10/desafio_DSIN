import { Routes } from '@angular/router';
import { Cadastro } from './auth/cadastro';
import { Login } from './auth/login';
import { NovoAgendamento } from './agendamento/novo-agendamento';
import { authGuard, visitanteGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [visitanteGuard] },
  { path: 'cadastro', component: Cadastro, canActivate: [visitanteGuard] },
  { path: 'agendamento/novo', component: NovoAgendamento, canActivate: [authGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'agendamento/novo' },
  { path: '**', redirectTo: 'login' },
];
