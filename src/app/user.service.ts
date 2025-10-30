// src/app/user.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, tap, shareReplay } from 'rxjs/operators';
// 1. GARANTA QUE O AuthService NÃO está sendo importado aqui
// import { AuthService } from './auth/auth.service'; // <--- REMOVA ESTA LINHA

// Interface para os dados do usuário
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  notificationEmails?: string[]; // (Já deve estar plural/array)
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'https://backend-finan-a.vercel.app';
  // private apiUrl = 'http://localhost:3333';
  private currentUserSubject = new BehaviorSubject<UserProfile | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private userCache$: Observable<UserProfile | null> | null = null;

  // --- 2. CORREÇÃO NO CONSTRUCTOR ---
  // Remova 'private authService: AuthService' daqui
  constructor(private http: HttpClient) {
    // A lógica 'if (this.authService.isLoggedIn())' também deve ser removida daqui
    console.log('UserService instanciado.'); // Log para debug
  }

  // Método para buscar o perfil (chamado pelo AuthService)
  fetchUserProfile(): Observable<UserProfile | null> {
    if (!this.userCache$) {
        console.log('Cache de usuário vazio, buscando na API (/users/me)...');
        this.userCache$ = this.http.get<UserProfile>(`${this.apiUrl}/users/me`).pipe(
            tap(user => {
                console.log('Usuário recebido da API:', user);
                this.currentUserSubject.next(user);
            }),
            shareReplay(1),
            catchError(error => {
                console.error("Erro ao buscar perfil:", error);
                this.clearUser(); 
                return of(null);
            })
        );
    }
    return this.userCache$;
  }

  // Método para atualizar o perfil
  updateUserProfile(data: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.apiUrl}/users/me`, data).pipe(
      tap(updatedUser => {
        this.currentUserSubject.next(updatedUser);
        this.userCache$ = of(updatedUser).pipe(shareReplay(1));
      }),
      catchError(error => {
        console.error("Erro ao atualizar perfil:", error);
        throw error;
      })
    );
  }

  // Limpa o cache (chamado pelo AuthService)
  public clearUser(): void {
    this.currentUserSubject.next(null);
    this.userCache$ = null;
    console.log('Cache de usuário limpo.');
  }
}