import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { toLocalDateString, toUtcCalendarDateString } from '../../core/format-utils';
import { Conta, OrcamentoResumo } from '../../core/models';
import { ContaService } from '../../home/conta.service';
import { NotificationService } from '../notification.service';

@Component({
  selector: 'app-alerts-modal',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Alertas da Casa</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="close()">Fechar</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div *ngIf="contasAlerta.length === 0 && orcamentosAlerta.length === 0" class="empty-state">
        <ion-icon name="checkmark-circle-outline" style="color: #10B981;"></ion-icon>
        <p>Tudo em dia por aqui! Nenhuma conta vencendo ou orçamento no limite.</p>
      </div>

      <ng-container *ngIf="contasAlerta.length > 0">
        <h4 class="group-title">Contas vencidas ou vencendo em 3 dias</h4>
        <ion-list inset="true">
          <ion-item *ngFor="let conta of contasAlerta">
            <ion-label>
              <h3>{{ conta.descricao }}</h3>
              <p>
                {{ isVencida(conta) ? 'Vencida em' : 'Vence em' }}
                {{ conta.dataRegistro | date: 'dd/MM/yyyy' : 'UTC' }}
              </p>
            </ion-label>
            <div slot="end" class="alert-end">
              <strong class="money-val">{{ conta.valor | moneyMask: hideValues }}</strong>
              <ion-button size="small" color="success" fill="outline" (click)="pagar(conta)">
                Pagar
              </ion-button>
            </div>
          </ion-item>
        </ion-list>
      </ng-container>

      <ng-container *ngIf="orcamentosAlerta.length > 0">
        <h4 class="group-title">Orçamentos em atenção</h4>
        <ion-list inset="true">
          <ion-item *ngFor="let orc of orcamentosAlerta" button="true" (click)="goToPlanejamento()">
            <ion-label>
              <h3>{{ orc.categoria }} ({{ orc.percentual }}%)</h3>
              <p>
                {{ orc.gastoTotal | moneyMask: hideValues }} de
                {{ orc.valorLimite | moneyMask: hideValues }}
              </p>
            </ion-label>
            <ion-badge slot="end" [color]="orc.status === 'EXCEEDED' ? 'danger' : 'warning'">
              {{ orc.status === 'EXCEEDED' ? 'Estourado' : 'Atenção' }}
            </ion-badge>
          </ion-item>
        </ion-list>
      </ng-container>
    </ion-content>
  `,
  styles: [
    `
      .group-title {
        font-size: 0.82rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: #64748b;
        margin: 12px 16px 6px;
      }
      .alert-end {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .alert-end strong {
        font-size: 0.9rem;
        color: #ef4444;
      }
    `,
  ],
})
export class AlertsModalComponent {
  @Input() contasAlerta: Conta[] = [];
  @Input() orcamentosAlerta: OrcamentoResumo[] = [];
  @Input() hideValues = false;

  constructor(
    private modalCtrl: ModalController,
    private contaService: ContaService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  public isVencida(conta: Conta): boolean {
    return toUtcCalendarDateString(conta.dataRegistro) < toLocalDateString(new Date());
  }

  public goToPlanejamento(): void {
    void this.modalCtrl.dismiss();
    void this.router.navigate(['/tabs/planejamento']);
  }

  public pagar(conta: Conta): void {
    this.contaService.togglePagamento(conta.id).subscribe({
      next: () => {
        this.contasAlerta = this.contasAlerta.filter((c) => c.id !== conta.id);
        this.notificationService.showSuccess(`"${conta.descricao}" marcada como paga.`);
      },
      error: () => this.notificationService.showError('Erro ao atualizar conta.'),
    });
  }

  public close(): void {
    void this.modalCtrl.dismiss();
  }
}
