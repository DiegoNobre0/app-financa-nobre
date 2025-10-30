// src/app/tarefas/tarefa.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';


// Interface para o objeto Tarefa (baseado no schema)
export interface Tarefa {
  id: string;
  descricao: string;
  dataVencimento?: Date | null;
  concluida: boolean;
  userId: string;
}

// Interface para dados de criação (sem ID, userId)
type CreateTarefaData = Omit<Tarefa, 'id' | 'userId' | 'concluida'>;
// Interface para dados de atualização
type UpdateTarefaData = Partial<Pick<Tarefa, 'descricao' | 'dataVencimento' | 'concluida'>>;


@Injectable({
  providedIn: 'root' // Disponível globalmente
})
export class TarefaService {

  private apiUrl = 'https://backend-finan-a.vercel.app';
  // private apiUrl = 'http://localhost:3333';

  constructor(private http: HttpClient) { }

  // GET /tarefas - Busca todas as tarefas do usuário
  getTarefas(): Observable<Tarefa[]> {
    return this.http.get<Tarefa[]>(`${this.apiUrl}/tarefas`)
      .pipe(
        catchError(this.handleError<Tarefa[]>('getTarefas', []))
      );
  }

  // POST /tarefas - Cria uma nova tarefa
  createTarefa(tarefaData: CreateTarefaData): Observable<Tarefa> {
    return this.http.post<Tarefa>(`${this.apiUrl}/tarefas`, tarefaData)
      .pipe(
        catchError(this.handleError<Tarefa>('createTarefa'))
      );
  }

  // PUT /tarefas/:id - Atualiza uma tarefa (descrição, data, ou status)
  updateTarefa(id: string, data: UpdateTarefaData): Observable<Tarefa> {
    return this.http.put<Tarefa>(`${this.apiUrl}/tarefas/${id}`, data)
      .pipe(
        catchError(this.handleError<Tarefa>('updateTarefa'))
      );
  }

  // DELETE /tarefas/:id - Deleta uma tarefa
  deleteTarefa(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/tarefas/${id}`)
      .pipe(
        catchError(this.handleError<any>('deleteTarefa'))
      );
  }

  // Handler de erro genérico
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} falhou: ${error.message}`, error); 
      // Retorna um resultado vazio para o app continuar funcionando
      return of(result as T); 
    };
  }
}