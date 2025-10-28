import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service'; // Importa o serviço que já criamos

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    
    // Pega o token do nosso serviço
    const token = this.authService.getToken();

    // Se o token existir, clona a requisição e adiciona o header
    if (token) {
      // Clona a requisição para adicionar o novo header
      const cloned = request.clone({
        headers: request.headers.set('Authorization', `Bearer ${token}`)
      });

      // Passa a requisição clonada para o próximo handler
      return next.handle(cloned);
    }

    // Se não houver token, apenas passa a requisição original
    return next.handle(request);
  }
}