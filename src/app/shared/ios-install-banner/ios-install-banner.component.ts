import { Component } from '@angular/core';
import { PwaService } from '../../core/pwa.service';

@Component({
  selector: 'app-ios-install-banner',
  template: `
    <div class="ios-banner" *ngIf="pwa.showIosBanner$ | async">
      <div class="ios-banner-text">
        <strong>Instalar no iPhone</strong>
        <span>
          Toque em <ion-icon name="share-outline"></ion-icon> e depois em
          <strong>Adicionar à Tela de Início</strong> para usar como aplicativo e receber alertas.
        </span>
      </div>
      <ion-button fill="clear" size="small" (click)="pwa.dismissIosBanner()" aria-label="Fechar aviso">
        <ion-icon slot="icon-only" name="close"></ion-icon>
      </ion-button>
    </div>
  `,
  styles: [
    `
      .ios-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        color: #ffffff;
        padding: 12px 14px;
        border-radius: 16px;
        margin-bottom: 14px;
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14);
      }
      .ios-banner-text {
        display: flex;
        flex-direction: column;
        gap: 3px;
        font-size: 0.82rem;
        line-height: 1.35;
      }
      .ios-banner-text strong {
        font-size: 0.88rem;
      }
      .ios-banner-text ion-icon {
        vertical-align: middle;
        font-size: 1rem;
        color: #38bdf8;
      }
      ion-button {
        --color: #cbd5e1;
        margin: 0;
      }
    `,
  ],
})
export class IosInstallBannerComponent {
  constructor(public pwa: PwaService) {}
}
