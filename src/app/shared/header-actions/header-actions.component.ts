import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { AlertsStateService } from '../../core/alerts-state.service';
import { PrivacyService } from '../../core/privacy.service';
import { AlertsModalComponent } from '../alerts-modal/alerts-modal.component';

@Component({
  selector: 'app-header-actions',
  template: `
    <div class="header-actions">
      <ion-button fill="clear" (click)="privacy.toggle()" aria-label="Alternar privacidade dos valores">
        <ion-icon
          slot="icon-only"
          [name]="(privacy.isHidden$ | async) ? 'eye-off-outline' : 'eye-outline'">
        </ion-icon>
      </ion-button>

      <ion-button fill="clear" class="bell-btn" (click)="openAlerts()" aria-label="Ver alertas">
        <ion-icon slot="icon-only" name="notifications-outline"></ion-icon>
        <span class="bell-badge" *ngIf="(alertsState.totalAlerts$ | async) as count">
          {{ count > 9 ? '9+' : count }}
        </span>
      </ion-button>
    </div>
  `,
  styles: [
    `
      .header-actions {
        display: flex;
        align-items: center;
      }
      .bell-btn {
        position: relative;
      }
      .bell-badge {
        position: absolute;
        top: 4px;
        right: 4px;
        min-width: 16px;
        height: 16px;
        padding: 0 4px;
        border-radius: 999px;
        background: #ef4444;
        color: #ffffff;
        font-size: 0.65rem;
        font-weight: 700;
        line-height: 16px;
        text-align: center;
      }
    `,
  ],
})
export class HeaderActionsComponent {
  constructor(
    public privacy: PrivacyService,
    public alertsState: AlertsStateService,
    private modalCtrl: ModalController
  ) {}

  public async openAlerts(): Promise<void> {
    const snap = this.alertsState.snapshot;
    const modal = await this.modalCtrl.create({
      component: AlertsModalComponent,
      componentProps: {
        contasAlerta: snap.contas,
        orcamentosAlerta: snap.orcamentos,
        hideValues: this.privacy.isHidden,
      },
      initialBreakpoint: 0.75,
      breakpoints: [0, 0.75, 0.95],
      cssClass: 'quick-add-sheet',
    });
    await modal.present();
  }
}
