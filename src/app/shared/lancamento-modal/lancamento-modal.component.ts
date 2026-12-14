import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { APP_CATEGORIES, CategoryMeta } from '../../core/categories';
import {
  parseMoneyInput,
  toLocalDateString,
  toUtcCalendarDateString,
} from '../../core/format-utils';
import { Conta, FamilyMember } from '../../core/models';
import { ContaService } from '../../home/conta.service';
import { PlanejamentoService } from '../../planejamento/planejamento.service';
import { UserService } from '../../user.service';
import { NotificationService } from '../notification.service';

@Component({
  selector: 'app-lancamento-modal',
  templateUrl: './lancamento-modal.component.html',
  styleUrls: ['./lancamento-modal.component.scss'],
})
export class LancamentoModalComponent implements OnInit, OnDestroy {
  @Input() initialType: 'INCOME' | 'EXPENSE' = 'EXPENSE';
  @Input() conta?: Conta;

  form!: FormGroup;
  isEditing = false;
  isLoading = false;
  members: FamilyMember[] = [];
  currentUserId = '';
  frequencia: 'UNICA' | 'PARCELADA' | 'FIXA' = 'UNICA';
  private userSub?: Subscription;

  constructor(
    private fb: FormBuilder,
    private modalCtrl: ModalController,
    private contaService: ContaService,
    private planejamentoService: PlanejamentoService,
    private userService: UserService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.isEditing = Boolean(this.conta);

    this.userSub = this.userService.currentUser$.subscribe((user) => {
      if (user) {
        this.currentUserId = user.id;
        this.members = user.family?.members ?? [];
      }
    });
    if (!this.userService.currentUserSnapshot) {
      this.userService.fetchUserProfile().subscribe();
    }

    const tipoInicial = this.conta?.tipoCadastro ?? this.initialType;
    const defaultCat = tipoInicial === 'INCOME' ? 'Salário' : 'Alimentação';
    const dataInicial = this.conta?.dataRegistro
      ? toUtcCalendarDateString(this.conta.dataRegistro)
      : toLocalDateString(new Date());

    const responsavelInicial =
      this.conta?.responsavelScope === 'INDIVIDUAL' && this.conta?.responsavelUserId
        ? this.conta.responsavelUserId
        : 'CASA';

    this.form = this.fb.group({
      tipoCadastro: [tipoInicial, Validators.required],
      descricao: [this.conta?.descricao ?? '', [Validators.required]],
      valorInput: [this.conta ? String(this.conta.valor).replace('.', ',') : '', [Validators.required]],
      dataRegistro: [dataInicial, [Validators.required]],
      categoria: [this.conta?.categoria ?? defaultCat, [Validators.required]],
      responsavel: [responsavelInicial, [Validators.required]],
      pagamento: [this.conta ? this.conta.pagamento : true],
      parcelasTotal: [this.conta?.parcelasTotal ?? 2, [Validators.min(2), Validators.max(72)]],
    });
  }

  ngOnDestroy(): void {
    this.userSub?.unsubscribe();
  }

  public get categoriasDisponiveis(): CategoryMeta[] {
    const tipo = this.form.get('tipoCadastro')?.value as 'INCOME' | 'EXPENSE';
    return APP_CATEGORIES.filter((c) => c.forType === tipo || c.forType === 'BOTH');
  }

  public onTipoChange(tipo: unknown): void {
    const nextTipo = tipo === 'INCOME' ? 'INCOME' : 'EXPENSE';
    this.form.patchValue({
      tipoCadastro: nextTipo,
      categoria: nextTipo === 'INCOME' ? 'Salário' : 'Alimentação',
    });
  }

  public selectCategoria(cat: string): void {
    this.form.patchValue({ categoria: cat });
  }

  public onFrequenciaChange(freq: unknown): void {
    if (freq === 'PARCELADA' || freq === 'FIXA') {
      this.frequencia = freq;
    } else {
      this.frequencia = 'UNICA';
    }
  }

  public parseValor(): number {
    return parseMoneyInput(this.form.get('valorInput')?.value);
  }

  public salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valor = this.parseValor();
    if (!Number.isFinite(valor) || valor <= 0) {
      this.notificationService.showError('Informe um valor maior que zero.');
      return;
    }

    const v = this.form.value;
    const isCasa = v.responsavel === 'CASA';
    const responsavelScope: 'CASA' | 'INDIVIDUAL' = isCasa ? 'CASA' : 'INDIVIDUAL';
    const responsavelUserId = isCasa ? null : v.responsavel;

    this.isLoading = true;

    if (this.isEditing && this.conta) {
      this.contaService
        .updateConta(this.conta.id, {
          descricao: v.descricao,
          valor,
          dataRegistro: v.dataRegistro,
          categoria: v.categoria,
          tipoCadastro: v.tipoCadastro,
          pagamento: Boolean(v.pagamento),
          responsavelScope,
          responsavelUserId,
        })
        .subscribe({
          next: () => {
            this.isLoading = false;
            this.notificationService.showSuccess('Lançamento atualizado!');
            void this.modalCtrl.dismiss({ saved: true });
          },
          error: (err) => {
            this.isLoading = false;
            this.notificationService.showError(err?.error?.message || 'Erro ao atualizar lançamento.');
          },
        });
      return;
    }

    if (this.frequencia === 'FIXA') {
      const parsedDate = new Date(`${v.dataRegistro}T12:00:00`);
      const diaVencimento = Number.isNaN(parsedDate.getTime()) ? 1 : parsedDate.getDate();

      this.planejamentoService
        .createRecorrencia({
          descricao: v.descricao,
          valor,
          categoria: v.categoria,
          tipoCadastro: v.tipoCadastro,
          diaVencimento,
          responsavelScope,
          responsavelUserId,
          dataInicio: v.dataRegistro,
        })
        .subscribe({
          next: () => {
            this.isLoading = false;
            this.contaService.notifyChanged();
            this.notificationService.showSuccess('Conta fixa criada e lançada no mês!');
            void this.modalCtrl.dismiss({ saved: true });
          },
          error: (err) => {
            this.isLoading = false;
            this.notificationService.showError(err?.error?.message || 'Erro ao criar conta fixa.');
          },
        });
      return;
    }

    const isParcelado = this.frequencia === 'PARCELADA';
    const parcelasTotal = isParcelado ? Number(v.parcelasTotal) : 1;
    if (isParcelado && (!Number.isFinite(parcelasTotal) || parcelasTotal < 2)) {
      this.isLoading = false;
      this.notificationService.showError('Parcelamento precisa de pelo menos 2 parcelas.');
      return;
    }

    this.contaService
      .createConta({
        descricao: v.descricao,
        valorTotal: valor,
        dataRegistro: v.dataRegistro,
        categoria: v.categoria,
        tipoCadastro: v.tipoCadastro,
        pagamento: Boolean(v.pagamento),
        isParcelado,
        parcelasTotal,
        responsavelScope,
        responsavelUserId,
      })
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.notificationService.showSuccess(
            isParcelado ? `Lançado em ${parcelasTotal}x!` : 'Lançamento salvo!'
          );
          void this.modalCtrl.dismiss({ saved: true });
        },
        error: (err) => {
          this.isLoading = false;
          this.notificationService.showError(err?.error?.message || 'Erro ao salvar lançamento.');
        },
      });
  }

  public close(): void {
    void this.modalCtrl.dismiss();
  }
}
