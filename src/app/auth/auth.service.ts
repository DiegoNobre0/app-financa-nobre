import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'; // 1. Importe o HttpClient
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs'; // 2. Importe Observable
import { catchError, map } from 'rxjs/operators'; // 3. Importe operadores

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'https://backend-finan-a.vercel.app/';
  private tokenKey = 'financa_token';

  // 4. Injete o HttpClient
  constructor(private router: Router, private http: HttpClient) { }

  // --- MÉTODOS DE API (Agora retornam Observable) ---

  login(email: string, password: string): Observable<boolean> {
    return this.http.post<any>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        map(response => {
          // O 'response' aqui é o objeto { token: "..." }
          if (response && response.token) {
            
            // --- CORREÇÃO AQUI ---
            // Estava: this.saveToken(response.data.token)
            this.saveToken(response.token); 
            // ---------------------

            return true;
          }
          return false;
        }),
        catchError(error => {
          console.error('Erro no login:', error); // Isto é o seu log 401
          return of(false); 
        })
      );
  }

  register(name: string, email: string, password: string): Observable<boolean> {
    return this.http.post<any>(`${this.apiUrl}/users`, { name, email, password })
      .pipe(
        map(() => true), // Se deu 201 Created, retorna true
        catchError(error => {
          console.error('Erro no registro:', error);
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
    this.router.navigate(['/']); 
  }
}