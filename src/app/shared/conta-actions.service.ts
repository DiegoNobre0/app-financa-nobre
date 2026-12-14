import { Injectable } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular';
import { Conta } from '../core/models';
import { ContaService } from '../home/conta.service';
import { LancamentoModalComponent } from './lancamento-modal/lancamento-modal.component';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root',
})
export class ContaActionsService {
  constructor(
    private modalCtrl: ModalController,
    private alertCtrl: AlertController,
    private contaService: ContaService,
    private notificationService: NotificationService
  ) {}

  public async openQuickAdd(initialType: 'INCOME' | 'EXPENSE' = 'EXPENSE'): Promise<boolean> {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const modal = await this.modalCtrl.create({
      component: LancamentoModalComponent,
      componentProps: { initialType },
      ...(isMobile ? { initialBreakpoint: 0.94, breakpoints: [0, 0.72, 0.94] } : {}),
      cssClass: 'quick-add-sheet',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    return Boolean(data?.saved);
  }

  public async openEdit(conta: Conta): Promise<boolean> {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const modal = await this.modalCtrl.create({
      component: LancamentoModalComponent,
      componentProps: { conta, initialType: conta.tipoCadastro },
      ...(isMobile ? { initialBreakpoint: 0.94, breakpoints: [0, 0.72, 0.94] } : {}),
      cssClass: 'quick-add-sheet',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    return Boolean(data?.saved);
  }

  public togglePagamento(conta: Conta): void {
    this.contaService.togglePagamento(conta.id).subscribe({
      next: (updated) => {
        const label = updated.pagamento
          ? conta.tipoCadastro === 'INCOME'
            ? 'recebida'
            : 'paga'
          : 'pendente';
        this.notificationService.showSuccess(`"${conta.descricao}" marcada como ${label}.`);
      },
      error: () => this.notificationService.showError('Erro ao atualizar status.'),
    });
  }

  public async confirmAndDelete(conta: Conta): Promise<void> {
    if (conta.isParcelado && conta.idCompra) {
      const baseName = conta.descricao.replace(/\s*\(Parcela.*\)$/, '');
      const alert = await this.alertCtrl.create({
        header: 'Excluir parcelamento',
        message: `"${baseName}" (${conta.parcelaAtual}/${conta.parcelasTotal}). Deseja excluir apenas esta parcela ou todas?`,
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          {
            text: 'Só esta parcela',
            handler: () => this.executeDeleteSingle(conta.id),
          },
          {
            text: 'Todas as parcelas',
            role: 'destructive',
            handler: () => this.executeDeleteAllInstallments(conta.id),
          },
        ],
      });
      await alert.present();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Excluir conta',
      message: `Tem certeza que deseja excluir "${conta.descricao}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => this.executeDeleteSingle(conta.id),
        },
      ],
    });
    await alert.present();
  }

  private executeDeleteSingle(id: string): void {
    this.contaService.deleteConta(id).subscribe({
      next: () => this.notificationService.showSuccess('Lançamento excluído.'),
      error: () => this.notificationService.showError('Erro ao excluir lançamento.'),
    });
  }

  private executeDeleteAllInstallments(id: string): void {
    this.contaService.deleteParcelamento(id).subscribe({
      next: (res) => this.notificationService.showSuccess(res.message || 'Parcelas excluídas.'),
      error: () => this.notificationService.showError('Erro ao excluir parcelamento.'),
    });
  }
}
