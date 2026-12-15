import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_URL } from './api';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const paraApi = req.url.startsWith(API_URL);
  const rotaAuth = req.url.startsWith(`${API_URL}/auth/`);
  const token = auth.token;

  const requisicao =
    token && paraApi && !rotaAuth
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(requisicao).pipe(
    catchError((e: HttpErrorResponse) => {
      // token expirado ou inválido: volta para o login
      if (e.status === 401 && paraApi && !rotaAuth) auth.sair();
      return throwError(() => e);
    }),
  );
};
