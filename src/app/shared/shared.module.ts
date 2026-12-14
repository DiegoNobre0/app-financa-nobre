import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { registerAppIcons } from '../core/icons';
import { MoneyMaskPipe } from './pipes/money-mask.pipe';
import { IosInstallBannerComponent } from './ios-install-banner/ios-install-banner.component';
import { AlertsModalComponent } from './alerts-modal/alerts-modal.component';
import { LancamentoModalComponent } from './lancamento-modal/lancamento-modal.component';
import { HeaderActionsComponent } from './header-actions/header-actions.component';

@NgModule({
  declarations: [
    MoneyMaskPipe,
    IosInstallBannerComponent,
    AlertsModalComponent,
    LancamentoModalComponent,
    HeaderActionsComponent,
  ],
  imports: [CommonModule, ReactiveFormsModule, IonicModule],
  exports: [
    MoneyMaskPipe,
    IosInstallBannerComponent,
    AlertsModalComponent,
    LancamentoModalComponent,
    HeaderActionsComponent,
  ],
})
export class SharedModule {
  constructor() {
    registerAppIcons();
  }
}
