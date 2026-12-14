import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { OrcamentoResumo, Recorrencia } from '../core/models';

export interface CreateRecorrenciaInput {
  descricao: string;
  valor: number;
  categoria: string;
  tipoCadastro: 'INCOME' | 'EXPENSE';
  diaVencimento: number;
  responsavelScope: 'CASA' | 'INDIVIDUAL';
  responsavelUserId?: string | null;
  dataInicio?: string;
}

@Injectable({
  providedIn: 'root',
})
export class PlanejamentoService {
  private readonly apiUrl = environment.apiUrl;
  private changedSubject = new Subject<void>();
  public readonly planejamentoChanged$ = this.changedSubject.asObservable();

  constructor(private http: HttpClient) {}

  public getRecorrencias(): Observable<Recorrencia[]> {
    return this.http
      .get<Recorrencia[]>(`${this.apiUrl}/recorrencias`)
      .pipe(catchError(() => of([])));
  }

  public createRecorrencia(payload: CreateRecorrenciaInput): Observable<Recorrencia> {
    return this.http
      .post<Recorrencia>(`${this.apiUrl}/recorrencias`, payload)
      .pipe(tap(() => this.changedSubject.next()));
  }

  public updateRecorrencia(
    id: string,
    payload: Partial<CreateRecorrenciaInput> & { ativa?: boolean }
  ): Observable<Recorrencia> {
    return this.http
      .put<Recorrencia>(`${this.apiUrl}/recorrencias/${id}`, payload)
      .pipe(tap(() => this.changedSubject.next()));
  }

  public toggleRecorrencia(id: string): Observable<Recorrencia> {
    return this.http
      .patch<Recorrencia>(`${this.apiUrl}/recorrencias/${id}/toggle`, {})
      .pipe(tap(() => this.changedSubject.next()));
  }

  public deleteRecorrencia(id: string): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(`${this.apiUrl}/recorrencias/${id}`)
      .pipe(tap(() => this.changedSubject.next()));
  }

  public gerarMes(mes: string): Observable<{ mes: string; createdCount: number }> {
    return this.http
      .post<{ mes: string; createdCount: number }>(`${this.apiUrl}/recorrencias/gerar-mes`, { mes })
      .pipe(catchError(() => of({ mes, createdCount: 0 })));
  }

  public getOrcamentos(mes: string): Observable<OrcamentoResumo[]> {
    return this.http
      .get<OrcamentoResumo[]>(`${this.apiUrl}/orcamentos`, { params: { mes } })
      .pipe(catchError(() => of([])));
  }

  public upsertOrcamento(payload: {
    categoria: string;
    valorLimite: number;
    mesReferencia?: string;
    alertaPercentual?: number;
  }): Observable<unknown> {
    return this.http
      .put(`${this.apiUrl}/orcamentos`, payload)
      .pipe(tap(() => this.changedSubject.next()));
  }

  public deleteOrcamento(id: string): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(`${this.apiUrl}/orcamentos/${id}`)
      .pipe(tap(() => this.changedSubject.next()));
  }
}
