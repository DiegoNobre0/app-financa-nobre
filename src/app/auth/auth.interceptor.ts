import { Injectable, Injector } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private injector: Injector) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const authService = this.injector.get(AuthService);
    const token = authService.getToken();

    const cloned = token
      ? request.clone({ headers: request.headers.set('Authorization', `Bearer ${token}`) })
      : request;

    return next.handle(cloned).pipe(
      catchError((error: HttpErrorResponse) => {
        const isAuthEndpoint =
          request.url.endsWith('/login') || request.url.endsWith('/users');
        if (error.status === 401 && !isAuthEndpoint) {
          authService.logout();
        }
        return throwError(() => error);
      })
    );
  }
}
