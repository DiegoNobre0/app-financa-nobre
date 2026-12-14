import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { UserProfile } from '../core/models';
import { UserService } from '../user.service';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  displayName?: string;
  familyName?: string;
  inviteCode?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = environment.apiUrl;
  private readonly tokenKey = 'financa_token';
  private readonly rememberKey = 'financa_remember_me';

  constructor(
    private router: Router,
    private http: HttpClient,
    private userService: UserService
  ) {}

  public login(identifier: string, password: string, rememberMe = true): Observable<boolean> {
    return this.http
      .post<{ token: string; user: UserProfile }>(`${this.apiUrl}/login`, {
        identifier,
        password,
        rememberMe,
      })
      .pipe(
        tap((response) => {
          if (response?.token) {
            this.saveToken(response.token, rememberMe);
            if (response.user) {
              this.userService.setUser(response.user);
            } else {
              this.userService.fetchUserProfile().subscribe();
            }
          }
        }),
        map((response) => Boolean(response?.token)),
        catchError((err) => (err?.status === 0 ? throwError(() => err) : of(false)))
      );
  }

  public register(payload: RegisterPayload): Observable<UserProfile> {
    return this.http.post<UserProfile>(`${this.apiUrl}/users`, payload);
  }

  public forgotPassword(email: string): Observable<{ message: string; delivered: boolean }> {
    return this.http.post<{ message: string; delivered: boolean }>(
      `${this.apiUrl}/auth/forgot-password`,
      { email }
    );
  }

  public resetPassword(payload: {
    email: string;
    code: string;
    newPassword: string;
  }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/auth/reset-password`, payload);
  }

  public changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/auth/change-password`, payload);
  }

  public refreshSessionIfNeeded(): void {
    const token = this.getToken();
    if (!token) return;

    const expMs = this.decodeExpMs(token);
    if (!expMs || expMs <= Date.now()) return;

    const shouldRemember = localStorage.getItem(this.rememberKey) !== 'false';
    if (!shouldRemember) return;

    const refreshWindowMs = 150 * 24 * 60 * 60 * 1000;
    if (expMs - Date.now() < refreshWindowMs) {
      this.http
        .post<{ token: string; user: UserProfile }>(`${this.apiUrl}/auth/refresh`, {})
        .pipe(catchError(() => of(null)))
        .subscribe((res) => {
          if (res?.token) {
            this.saveToken(res.token, true);
            if (res.user) this.userService.setUser(res.user);
          }
        });
    }
  }

  private saveToken(token: string, rememberMe: boolean): void {
    localStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.tokenKey);
    localStorage.setItem(this.rememberKey, String(rememberMe));
    if (rememberMe) {
      localStorage.setItem(this.tokenKey, token);
    } else {
      sessionStorage.setItem(this.tokenKey, token);
    }
  }

  public getToken(): string | null {
    return localStorage.getItem(this.tokenKey) ?? sessionStorage.getItem(this.tokenKey);
  }

  public isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    const expMs = this.decodeExpMs(token);
    if (expMs && expMs <= Date.now()) {
      localStorage.removeItem(this.tokenKey);
      sessionStorage.removeItem(this.tokenKey);
      return false;
    }
    return true;
  }

  public logout(): void {
    localStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.tokenKey);
    this.userService.clearUser();
    void this.router.navigate(['/auth/login']);
  }

  private decodeExpMs(token: string): number | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
    } catch {
      return null;
    }
  }
}
