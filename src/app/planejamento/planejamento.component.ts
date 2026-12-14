import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController } from '@ionic/angular';
import { forkJoin, Subscription } from 'rxjs';
import { APP_CATEGORIES, getCategoryMeta } from '../core/categories';
import { FamilyMember, OrcamentoResumo, Recorrencia } from '../core/models';
import { PrivacyService } from '../core/privacy.service';
import { ContaService } from '../home/conta.service';
import { NotificationService } from '../shared/notification.service';
import { UserService } from '../user.service';
import { PlanejamentoService } from './planejamento.service';

@Component({
  selector: 'app-planejamento',
  templateUrl: './planejamento.component.html',
  styleUrls: ['./planejamento.component.scss'],
})
export class PlanejamentoComponent implements OnInit, OnDestroy {
  public tab: 'FIXAS' | 'ORCAMENTOS' = 'FIXAS';
  public recorrencias: Recorrencia[] = [];
  public orcamentos: OrcamentoResumo[] = [];
  public members: FamilyMember[] = [];
  public isLoading = true;
  public showRecForm = false;
  public showOrcForm = false;

  public currentDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  public recForm!: FormGroup;
  public orcForm!: FormGroup;

  public totalFixoReceitas = 0;
  public totalFixoDespesas = 0;

  private subs = new Subscription();

  constructor(
    private fb: FormBuilder,
    private planejamentoService: PlanejamentoService,
    private contaService: ContaService,
    private userService: UserService,
    private notificationService: NotificationService,
    private alertCtrl: AlertController,
    public privacy: PrivacyService
  ) {}

  ngOnInit(): void {
    this.recForm = this.fb.group({
      descricao: ['', Validators.required],
      valor: [null, [Validators.required, Validators.min(0.01)]],
      tipoCadastro: ['EXPENSE', Validators.required],
      categoria: ['Contas e serviços', Validators.required],
      diaVencimento: [5, [Validators.required, Validators.min(1), Validators.max(31)]],
      responsavel: ['CASA', Validators.required],
    });

    this.orcForm = this.fb.group({
      categoria: ['Alimentação', Validators.required],
      valorLimite: [null, [Validators.required, Validators.min(1)]],
      alertaPercentual: [80, [Validators.required, Validators.min(10), Validators.max(100)]],
      mesReferencia: ['DEFAULT', Validators.required],
    });

    this.subs.add(
      this.userService.currentUser$.subscribe((user) => {
        this.members = user?.family?.members ?? [];
      })
    );

    this.subs.add(this.planejamentoService.planejamentoChanged$.subscribe(() => this.loadData()));
    this.subs.add(this.contaService.contasChanged$.subscribe(() => this.loadData()));
    this.loadData();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  public get selectedMesKey(): string {
    const year = this.currentDate.getFullYear();
    const month = String(this.currentDate.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  public get selectedMesLabel(): string {
    return this.currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }

  public get expenseCategories() {
    return APP_CATEGORIES.filter((c) => c.forType === 'EXPENSE' || c.forType === 'BOTH');
  }

  public get categoriasRecorrencia() {
    const tipo = this.recForm?.get('tipoCadastro')?.value === 'INCOME' ? 'INCOME' : 'EXPENSE';
    return APP_CATEGORIES.filter((c) => c.forType === tipo || c.forType === 'BOTH');
  }

  public onRecTipoChange(): void {
    const tipo = this.recForm.get('tipoCadastro')?.value;
    this.recForm.patchValue({
      categoria: tipo === 'INCOME' ? 'Salário' : 'Contas e serviços',
    });
  }

  public onTabChange(val: unknown): void {
    this.tab = val === 'ORCAMENTOS' ? 'ORCAMENTOS' : 'FIXAS';
  }

  public changeMonth(delta: number): void {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() + delta,
      1
    );
    this.loadData();
  }

  public onRefresh(event: CustomEvent): void {
    this.loadData(() => (event.target as HTMLIonRefresherElement)?.complete());
  }

  public loadData(done?: () => void): void {
    this.isLoading = true;
    forkJoin({
      recorrencias: this.planejamentoService.getRecorrencias(),
      orcamentos: this.planejamentoService.getOrcamentos(this.selectedMesKey),
    }).subscribe({
      next: ({ recorrencias, orcamentos }) => {
        this.recorrencias = recorrencias;
        this.orcamentos = orcamentos;
        this.totalFixoReceitas = recorrencias
          .filter((r) => r.ativa && r.tipoCadastro === 'INCOME')
          .reduce((s, r) => s + r.valor, 0);
        this.totalFixoDespesas = recorrencias
          .filter((r) => r.ativa && r.tipoCadastro === 'EXPENSE')
          .reduce((s, r) => s + r.valor, 0);
        this.isLoading = false;
        done?.();
      },
      error: () => {
        this.isLoading = false;
        done?.();
      },
    });
  }

  public salvarRecorrencia(): void {
    if (this.recForm.invalid) return;
    const v = this.recForm.value;
    const isCasa = v.responsavel === 'CASA';

    this.planejamentoService
      .createRecorrencia({
        descricao: v.descricao,
        valor: Number(v.valor),
        tipoCadastro: v.tipoCadastro,
        categoria: v.categoria,
        diaVencimento: Number(v.diaVencimento),
        responsavelScope: isCasa ? 'CASA' : 'INDIVIDUAL',
        responsavelUserId: isCasa ? null : v.responsavel,
      })
      .subscribe({
        next: () => {
          this.notificationService.showSuccess('Conta fixa salva!');
          this.showRecForm = false;
          this.recForm.patchValue({ descricao: '', valor: null });
          this.contaService.notifyChanged();
        },
        error: () => this.notificationService.showError('Erro ao salvar conta fixa.'),
      });
  }

  public toggleRecorrencia(rec: Recorrencia): void {
    this.planejamentoService.toggleRecorrencia(rec.id).subscribe({
      next: (updated) =>
        this.notificationService.showSuccess(
          updated.ativa ? 'Conta fixa ativada.' : 'Conta fixa pausada.'
        ),
      error: () => this.notificationService.showError('Erro ao atualizar conta fixa.'),
    });
  }

  public async deleteRecorrencia(rec: Recorrencia): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Excluir conta fixa',
      message: `Remover a recorrência "${rec.descricao}"? Os meses já lançados permanecem no extrato.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => {
            this.planejamentoService.deleteRecorrencia(rec.id).subscribe({
              next: () => this.notificationService.showSuccess('Conta fixa removida.'),
              error: () => this.notificationService.showError('Erro ao remover conta fixa.'),
            });
          },
        },
      ],
    });
    await alert.present();
  }

  public salvarOrcamento(): void {
    if (this.orcForm.invalid) return;
    const v = this.orcForm.value;
    const mesReferencia = v.mesReferencia === 'CURRENT' ? this.selectedMesKey : 'DEFAULT';

    this.planejamentoService
      .upsertOrcamento({
        categoria: v.categoria,
        valorLimite: Number(v.valorLimite),
        alertaPercentual: Number(v.alertaPercentual),
        mesReferencia,
      })
      .subscribe({
        next: () => {
          this.notificationService.showSuccess('Meta de orçamento salva!');
          this.showOrcForm = false;
          this.orcForm.patchValue({ valorLimite: null });
        },
        error: () => this.notificationService.showError('Erro ao salvar orçamento.'),
      });
  }

  public editarOrcamento(orc: OrcamentoResumo): void {
    this.orcForm.patchValue({
      categoria: orc.categoria,
      valorLimite: orc.valorLimite,
      alertaPercentual: orc.alertaPercentual,
      mesReferencia: orc.mesReferencia === 'DEFAULT' ? 'DEFAULT' : 'CURRENT',
    });
    this.showOrcForm = true;
  }

  public deleteOrcamento(orc: OrcamentoResumo): void {
    this.planejamentoService.deleteOrcamento(orc.id).subscribe({
      next: () => this.notificationService.showSuccess('Meta removida.'),
      error: () => this.notificationService.showError('Erro ao remover meta.'),
    });
  }

  public getCategoryEmoji(cat: string): string {
    return getCategoryMeta(cat).emoji;
  }

  public getOrcamentoColor(status: string): string {
    if (status === 'EXCEEDED') return 'danger';
    if (status === 'WARNING') return 'warning';
    return 'success';
  }
}
