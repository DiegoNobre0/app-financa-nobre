import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { toLocalDateString } from '../core/format-utils';
import { Conta } from '../core/models';

export type { Conta };

export interface SaldoPonto {
  data: string;
  saldo: number;
}

export interface CreateContaInput {
  descricao: string;
  dataRegistro: string;
  pagamento: boolean;
  valorTotal: number;
  categoria: string;
  tipoCadastro: 'INCOME' | 'EXPENSE';
  isParcelado: boolean;
  parcelasTotal?: number;
  responsavelScope: 'CASA' | 'INDIVIDUAL';
  responsavelUserId?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class ContaService {
  private readonly apiUrl = environment.apiUrl;
  private refreshTrigger = new Subject<void>();
  public readonly contasChanged$ = this.refreshTrigger.asObservable();

  constructor(private http: HttpClient) {}

  public notifyChanged(): void {
    this.refreshTrigger.next();
  }

  public getContas(): Observable<Conta[]> {
    return this.http.get<Conta[]>(`${this.apiUrl}/contas`).pipe(
      catchError((error) => {
        console.error('Erro ao buscar contas:', error);
        return of([]);
      })
    );
  }

  public createConta(payload: CreateContaInput): Observable<Conta | Conta[]> {
    return this.http
      .post<Conta | Conta[]>(`${this.apiUrl}/conta`, payload)
      .pipe(tap(() => this.notifyChanged()));
  }

  public updateConta(id: string, data: Partial<CreateContaInput> & { valor?: number }): Observable<Conta> {
    return this.http
      .put<Conta>(`${this.apiUrl}/conta/${id}`, data)
      .pipe(tap(() => this.notifyChanged()));
  }

  public deleteConta(id: string): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(`${this.apiUrl}/conta/${id}`)
      .pipe(tap(() => this.notifyChanged()));
  }

  public togglePagamento(id: string): Observable<Conta> {
    return this.http
      .patch<Conta>(`${this.apiUrl}/conta/${id}/toggle-pagamento`, {})
      .pipe(tap(() => this.notifyChanged()));
  }

  public deleteParcelamento(idParcela: string): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(`${this.apiUrl}/conta/parcelamento/${idParcela}`)
      .pipe(tap(() => this.notifyChanged()));
  }

  public updateParcelamento(
    idParcela: string,
    data: { descricao?: string; categoria?: string }
  ): Observable<{ message: string }> {
    return this.http
      .put<{ message: string }>(`${this.apiUrl}/conta/parcelamento/${idParcela}`, data)
      .pipe(tap(() => this.notifyChanged()));
  }

  public getSaldoEvolucao(
    startDate?: Date,
    endDate?: Date,
    responsavelScope?: string,
    responsavelUserId?: string
  ): Observable<SaldoPonto[]> {
    const params: Record<string, string> = {};
    if (startDate) params['startDate'] = toLocalDateString(startDate);
    if (endDate) params['endDate'] = toLocalDateString(endDate);
    if (responsavelScope === 'CASA') params['responsavelScope'] = 'CASA';
    if (responsavelUserId) params['responsavelUserId'] = responsavelUserId;

    return this.http
      .get<SaldoPonto[]>(`${this.apiUrl}/contas/saldo-evolucao`, { params })
      .pipe(catchError(() => of([])));
  }
}
