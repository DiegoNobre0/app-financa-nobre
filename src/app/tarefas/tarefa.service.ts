import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Tarefa } from '../core/models';

export type { Tarefa };

@Injectable({
  providedIn: 'root',
})
export class TarefaService {
  private readonly apiUrl = environment.apiUrl;
  private changedSubject = new Subject<void>();
  public readonly tarefasChanged$ = this.changedSubject.asObservable();

  constructor(private http: HttpClient) {}

  public getTarefas(): Observable<Tarefa[]> {
    return this.http
      .get<Tarefa[]>(`${this.apiUrl}/tarefas`)
      .pipe(catchError(() => of([])));
  }

  public createTarefa(data: {
    descricao: string;
    dataVencimento?: string | null;
    assignedToUserId?: string | null;
  }): Observable<Tarefa> {
    return this.http
      .post<Tarefa>(`${this.apiUrl}/tarefas`, data)
      .pipe(tap(() => this.changedSubject.next()));
  }

  public updateTarefa(
    id: string,
    data: Partial<{
      descricao: string;
      dataVencimento: string | null;
      concluida: boolean;
      assignedToUserId: string | null;
    }>
  ): Observable<Tarefa> {
    return this.http
      .put<Tarefa>(`${this.apiUrl}/tarefas/${id}`, data)
      .pipe(tap(() => this.changedSubject.next()));
  }

  public deleteTarefa(id: string): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(`${this.apiUrl}/tarefas/${id}`)
      .pipe(tap(() => this.changedSubject.next()));
  }
}
