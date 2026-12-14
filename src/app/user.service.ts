import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { FamilyInfo, UserProfile } from './core/models';

export type { UserProfile };

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly apiUrl = environment.apiUrl;
  private currentUserSubject = new BehaviorSubject<UserProfile | null>(null);
  public readonly currentUser$ = this.currentUserSubject.asObservable();
  private userCache$: Observable<UserProfile | null> | null = null;

  constructor(private http: HttpClient) {}

  public setUser(user: UserProfile): void {
    this.currentUserSubject.next(user);
    this.userCache$ = of(user).pipe(shareReplay(1));
  }

  public get currentUserSnapshot(): UserProfile | null {
    return this.currentUserSubject.value;
  }

  public fetchUserProfile(forceRefresh = false): Observable<UserProfile | null> {
    if (!this.userCache$ || forceRefresh) {
      this.userCache$ = this.http.get<UserProfile>(`${this.apiUrl}/users/me`).pipe(
        tap((user) => this.currentUserSubject.next(user)),
        shareReplay(1),
        catchError(() => {
          this.clearUser();
          return of(null);
        })
      );
    }
    return this.userCache$;
  }

  public updateUserProfile(data: {
    displayName?: string;
    avatarColor?: string;
    notifyPartnerActivity?: boolean;
  }): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.apiUrl}/users/me`, data).pipe(
      tap((updatedUser) => this.setUser(updatedUser))
    );
  }

  public getFamily(): Observable<FamilyInfo> {
    return this.http.get<FamilyInfo>(`${this.apiUrl}/family`);
  }

  public updateFamilyName(name: string): Observable<FamilyInfo> {
    return this.http.patch<FamilyInfo>(`${this.apiUrl}/family`, { name }).pipe(
      tap((fam) => {
        const curr = this.currentUserSubject.value;
        if (curr) {
          this.setUser({ ...curr, family: fam });
        }
      })
    );
  }

  public regenerateInviteCode(): Observable<{ id: string; name: string; inviteCode: string }> {
    return this.http
      .post<{ id: string; name: string; inviteCode: string }>(
        `${this.apiUrl}/family/regenerate-invite`,
        {}
      )
      .pipe(
        tap((updated) => {
          const curr = this.currentUserSubject.value;
          if (curr?.family) {
            this.setUser({
              ...curr,
              family: { ...curr.family, inviteCode: updated.inviteCode },
            });
          }
        })
      );
  }

  public clearUser(): void {
    this.currentUserSubject.next(null);
    this.userCache$ = null;
  }
}
