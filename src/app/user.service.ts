import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, tap, shareReplay } from 'rxjs/operators';
import { AuthService } from './auth/auth.service'; // Para saber se está logado

// Interface para os dados do usuário (pode expandir)
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  notificationEmail?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  // private apiUrl = 'https://backend-finan-a.vercel.app';
  private apiUrl = 'http://localhost:3333'; 
  
  // Cache simples para os dados do usuário
  private currentUserSubject = new BehaviorSubject<UserProfile | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private userCache$: Observable<UserProfile | null> | null = null;

  constructor(private http: HttpClient, private authService: AuthService) {
    // Tenta carregar o usuário se já estiver logado ao iniciar o app
    if (this.authService.isLoggedIn()) {
      this.fetchUserProfile().subscribe();
    }
   }

  // Busca o perfil do usuário logado (precisa de uma rota no backend!)
  fetchUserProfile(): Observable<UserProfile | null> {
    // Usa cache para evitar chamadas repetidas
    if (!this.userCache$) {
        this.userCache$ = this.http.get<UserProfile>(`${this.apiUrl}/users/me`).pipe(
            tap(user => this.currentUserSubject.next(user)), // Atualiza o BehaviorSubject
            shareReplay(1), // Cacheia o último valor emitido
            catchError(error => {
                console.error("Erro ao buscar perfil:", error);
                this.clearUser(); // Limpa em caso de erro
                return of(null);
            })
        );
    }
    return this.userCache$;
  }

  // Atualiza o perfil do usuário (precisa de uma rota no backend!)
  updateUserProfile(data: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.apiUrl}/users/me`, data).pipe(
      tap(updatedUser => {
        this.currentUserSubject.next(updatedUser); // Atualiza o BehaviorSubject
        // Atualiza o cache (importante!)
        this.userCache$ = of(updatedUser).pipe(shareReplay(1));
      }),
      catchError(error => {
        console.error("Erro ao atualizar perfil:", error);
        throw error; // Relança o erro para o componente tratar
      })
    );
  }

  // Limpa os dados do usuário (usado no logout)
  clearUser(): void {
    this.currentUserSubject.next(null);
    this.userCache$ = null;
  }
}