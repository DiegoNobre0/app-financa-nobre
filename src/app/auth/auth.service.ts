import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'; // 1. Importe o HttpClient
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs'; // 2. Importe Observable
import { catchError, map, tap } from 'rxjs/operators'; // 3. Importe operadores
import { UserService } from '../user.service'; // 1. Importe o UserService
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'https://backend-finan-a.vercel.app';
  //private apiUrl = 'http://localhost:3333';
  private tokenKey = 'financa_token';

  // 4. Injete o HttpClient
  constructor(
    private router: Router,
    private http: HttpClient,
    private userService: UserService
  ) { }

  // --- MÉTODOS DE API (Agora retornam Observable) ---

  login(name: string, password: string): Observable<boolean> {
    return this.http.post<any>(`${this.apiUrl}/login`, { name, password })
      .pipe(
        map(response => {
          if (response && response.token) {
            this.saveToken(response.token);
            return true;
          }
          return false;
        }),
        // 3. ADICIONE O 'tap' PARA BUSCAR O USUÁRIO APÓS LOGIN
        tap(success => {
          if (success) {
            // Se o login teve sucesso, "prepara" o cache do UserService
            this.userService.fetchUserProfile().subscribe();
          }
        }),
        catchError(error => {
          console.error('Erro no login:', error);
          return of(false);
        })
      );
  }

  register(name: string, email: string, password: string, email2?: string | null): Observable<boolean> {
    // Monta o payload, incluindo o email secundário se ele existir
    const payload: any = {
      name: name,
      email: email,
      password: password
    };
    if (email2) {
      payload.initialNotificationEmail = email2; // Nome do campo esperado pelo backend
    }

    return this.http.post<any>(`${this.apiUrl}/users`, payload)
      .pipe(
        map(() => true),
        catchError(error => {
          console.error('Erro no registro:', error);
          // Poderíamos extrair a mensagem de erro específica do backend aqui
          return of(false);
        })
      );
  }

  // --- MÉTODOS DE GERENCIAMENTO DO TOKEN (Continuam iguais) ---
  private saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
  isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token;
  }
 logout(): void {
    localStorage.removeItem(this.tokenKey);
    // 4. LIMPA O CACHE DO USUÁRIO no logout
    this.userService.clearUser(); 
    this.router.navigate(['/auth/login']); // Navega DEPOIS de limpar
  }
}