import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'; // 1. Importe
import { Observable, of } from 'rxjs'; // 2. Importe
import { catchError } from 'rxjs/operators'; // 3. Importe

// ... (Interface Conta)
export interface Conta {
  id: string;           // 1. ADICIONE A PROPRIEDADE 'id'
  descricao: string;    // 2. CORRIJA A DIGITAÇÃO (era 'escricao')
  dataRegistro: Date;
  pagamento: boolean;
  valor: number;
  categoria: string;
  tipoCadastro: "INCOME" | "EXPENSE";
  isParcelado: boolean;
  
  // Campos opcionais
  parcelaAtual?: number | null;
  parcelasTotal?: number | null;
  idCompra?: string | null;
  
  userId: string;
}

interface SaldoPonto {
  data: string; // YYYY-MM-DD
  saldo: number;
}

@Injectable({
  providedIn: 'root'
})
export class ContaService {
  private apiUrl = 'https://backend-finan-a.vercel.app';
  // private apiUrl = 'http://localhost:3333';
  constructor(private http: HttpClient) { } // 4. Injete

  getContas(): Observable<Conta[]> {
    return this.http.get<Conta[]>(`${this.apiUrl}/contas`)
      .pipe(
        catchError(error => {
          console.error('Erro ao buscar contas:', error);
          return of([]); // Retorna Observable de array vazio
        })
      );
  }

  createConta(data: Omit<Conta, 'id' | 'userId'>): Observable<Conta> {
    const payload = { ...data, valorTotal: data.valor };
    
    return this.http.post<Conta>(`${this.apiUrl}/conta`, payload)
      .pipe(
        catchError(error => {
          console.error('Erro ao criar conta:', error);
          throw error; // Lança o erro para o componente
        })
      );
  }

  // Método para Deletar
  deleteConta(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/conta/${id}`)
      .pipe(
        catchError(error => {
          console.error('Erro ao deletar conta:', error);
          throw error;
        })
      );
  }

  // Método para Editar
  // (Nota: a lógica de parcelamento no update é complexa,
  // vamos focar em editar uma única transação por enquanto)
  updateConta(id: string, data: any): Observable<Conta> {
    return this.http.put<Conta>(`${this.apiUrl}/conta/${id}`, data)
      .pipe(
        catchError(error => {
          console.error('Erro ao atualizar conta:', error);
          throw error;
        })
      );
  }
  togglePagamento(id: string): Observable<Conta> {
    return this.http.patch<Conta>(`${this.apiUrl}/conta/${id}/toggle-pagamento`, {}) // Envia um corpo vazio
      .pipe(
        catchError(error => {
          console.error('Erro ao atualizar status de pagamento:', error);
          throw error;
        })
      );
  }

  // --- 1. NOVO MÉTODO: Deletar TODAS as parcelas ---
  deleteParcelamento(idParcela: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/conta/parcelamento/${idParcela}`)
      .pipe(
        catchError(error => {
          console.error('Erro ao deletar parcelamento:', error);
          throw error;
        })
      );
  }

  // --- 2. NOVO MÉTODO: Editar dados base de TODAS as parcelas ---
  // (Envia apenas descrição e categoria)
  updateParcelamento(idParcela: string, data: { descricao?: string; categoria?: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/conta/parcelamento/${idParcela}`, data)
      .pipe(
        catchError(error => {
          console.error('Erro ao atualizar parcelamento:', error);
          throw error;
        })
      );
  }

  getSaldoEvolucao(startDate?: Date, endDate?: Date): Observable<SaldoPonto[]> {
    // Formata as datas para YYYY-MM-DD se existirem
    const params: { [key: string]: string } = {};
    if (startDate) params['startDate'] = startDate.toISOString().split('T')[0];
    if (endDate) params['endDate'] = endDate.toISOString().split('T')[0];
    
    return this.http.get<SaldoPonto[]>(`${this.apiUrl}/contas/saldo-evolucao`, { params })
      .pipe(
        catchError(error => {
          console.error('Erro ao buscar evolução do saldo:', error);
          return of([]); // Retorna vazio em caso de erro
        })
      );
  }
}