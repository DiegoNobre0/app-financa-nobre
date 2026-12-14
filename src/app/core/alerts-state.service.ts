import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { Conta, OrcamentoResumo } from './models';

@Injectable({
  providedIn: 'root',
})
export class AlertsStateService {
  private contasAlertaSubject = new BehaviorSubject<Conta[]>([]);
  private orcamentosAlertaSubject = new BehaviorSubject<OrcamentoResumo[]>([]);

  public readonly contasAlerta$ = this.contasAlertaSubject.asObservable();
  public readonly orcamentosAlerta$ = this.orcamentosAlertaSubject.asObservable();
  public readonly totalAlerts$ = combineLatest([
    this.contasAlertaSubject,
    this.orcamentosAlertaSubject,
  ]).pipe(map(([contas, orcs]) => contas.length + orcs.length));

  public updateFromContas(contas: Conta[]): void {
    const limite = new Date();
    limite.setHours(23, 59, 59, 999);
    limite.setDate(limite.getDate() + 3);

    const pendentes = contas
      .filter((c) => !c.pagamento && c.tipoCadastro === 'EXPENSE' && new Date(c.dataRegistro) <= limite)
      .sort((a, b) => new Date(a.dataRegistro).getTime() - new Date(b.dataRegistro).getTime());

    this.contasAlertaSubject.next(pendentes);
  }

  public updateFromOrcamentos(orcamentos: OrcamentoResumo[]): void {
    this.orcamentosAlertaSubject.next(
      orcamentos.filter((o) => o.status === 'WARNING' || o.status === 'EXCEEDED')
    );
  }

  public get snapshot() {
    return {
      contas: this.contasAlertaSubject.value,
      orcamentos: this.orcamentosAlertaSubject.value,
    };
  }
}
