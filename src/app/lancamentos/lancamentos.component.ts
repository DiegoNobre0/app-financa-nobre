import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { getCategoryMeta } from '../core/categories';
import { Conta, FamilyMember } from '../core/models';
import { PrivacyService } from '../core/privacy.service';
import { ContaService } from '../home/conta.service';
import { ContaActionsService } from '../shared/conta-actions.service';
import { UserService } from '../user.service';

@Component({
  selector: 'app-lancamentos',
  templateUrl: './lancamentos.component.html',
  styleUrls: ['./lancamentos.component.scss'],
})
export class LancamentosComponent implements OnInit, OnDestroy {
  public contas: Conta[] = [];
  public filtradas: Conta[] = [];
  public members: FamilyMember[] = [];
  public isLoading = true;

  public currentDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  public allMonths = false;
  public searchTerm = '';
  public statusFilter: 'ALL' | 'PENDENTE' | 'PAGO' = 'ALL';
  public tipoFilter: 'ALL' | 'INCOME' | 'EXPENSE' = 'ALL';
  public originFilter: 'ALL' | 'FIXA' | 'PARCELADA' = 'ALL';
  public scopeFilter = 'ALL';

  public totalEntradas = 0;
  public totalSaidas = 0;

  private subs = new Subscription();

  constructor(
    private contaService: ContaService,
    private userService: UserService,
    private route: ActivatedRoute,
    public privacy: PrivacyService,
    public contaActions: ContaActionsService
  ) {}

  ngOnInit(): void {
    const statusParam = this.route.snapshot.queryParamMap.get('status');
    if (statusParam === 'pendente') {
      this.statusFilter = 'PENDENTE';
    }

    this.subs.add(
      this.userService.currentUser$.subscribe((user) => {
        this.members = user?.family?.members ?? [];
      })
    );

    this.subs.add(this.contaService.contasChanged$.subscribe(() => this.loadContas()));
    this.loadContas();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  public get mesLabel(): string {
    return this.currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }

  public changeMonth(delta: number): void {
    this.allMonths = false;
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() + delta,
      1
    );
    this.applyFilters();
  }

  public toggleAllMonths(): void {
    this.allMonths = !this.allMonths;
    this.applyFilters();
  }

  public onSearch(value: string | null | undefined): void {
    this.searchTerm = (value || '').trim().toLowerCase();
    this.applyFilters();
  }

  public get isShowingAllFilters(): boolean {
    return this.statusFilter === 'ALL' && this.tipoFilter === 'ALL' && this.originFilter === 'ALL';
  }

  public resetAllFilters(): void {
    this.statusFilter = 'ALL';
    this.tipoFilter = 'ALL';
    this.originFilter = 'ALL';
    this.applyFilters();
  }

  public setStatus(status: 'ALL' | 'PENDENTE' | 'PAGO'): void {
    this.statusFilter = status;
    this.applyFilters();
  }

  public setTipo(tipo: 'ALL' | 'INCOME' | 'EXPENSE'): void {
    this.tipoFilter = tipo;
    this.applyFilters();
  }

  public setOrigin(origin: 'ALL' | 'FIXA' | 'PARCELADA'): void {
    this.originFilter = this.originFilter === origin ? 'ALL' : origin;
    this.applyFilters();
  }

  public onScopeChange(scope: unknown): void {
    this.scopeFilter = typeof scope === 'string' ? scope : 'ALL';
    this.applyFilters();
  }

  public onRefresh(event: CustomEvent): void {
    this.loadContas(() => (event.target as HTMLIonRefresherElement)?.complete());
  }

  public loadContas(done?: () => void): void {
    this.isLoading = true;
    this.contaService.getContas().subscribe({
      next: (list) => {
        this.contas = list;
        this.applyFilters();
        this.isLoading = false;
        done?.();
      },
      error: () => {
        this.isLoading = false;
        done?.();
      },
    });
  }

  public getCategoryEmoji(cat: string): string {
    return getCategoryMeta(cat).emoji;
  }

  public getMemberLabel(conta: Conta): string {
    if (conta.responsavelScope === 'CASA') return 'Casa';
    return conta.responsavelUser?.displayName || conta.responsavelUser?.name || 'Individual';
  }

  public getMemberColor(conta: Conta): string {
    if (conta.responsavelScope === 'CASA') return '#0EA5E9';
    return conta.responsavelUser?.avatarColor || '#0F172A';
  }

  public applyFilters(): void {
    const start = new Date(
      Date.UTC(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1, 0, 0, 0, 0)
    );
    const end = new Date(
      Date.UTC(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0, 23, 59, 59, 999)
    );

    let entradas = 0;
    let saidas = 0;

    this.filtradas = this.contas.filter((c) => {
      if (!this.allMonths) {
        const dt = new Date(c.dataRegistro);
        if (dt < start || dt > end) return false;
      }
      if (this.statusFilter === 'PENDENTE' && c.pagamento) return false;
      if (this.statusFilter === 'PAGO' && !c.pagamento) return false;
      if (this.tipoFilter !== 'ALL' && c.tipoCadastro !== this.tipoFilter) return false;
      if (this.originFilter === 'FIXA' && !c.recorrenciaId) return false;
      if (this.originFilter === 'PARCELADA' && !c.isParcelado) return false;

      if (this.scopeFilter === 'CASA' && c.responsavelScope !== 'CASA') return false;
      if (
        this.scopeFilter !== 'ALL' &&
        this.scopeFilter !== 'CASA' &&
        (c.responsavelScope !== 'INDIVIDUAL' || c.responsavelUserId !== this.scopeFilter)
      ) {
        return false;
      }

      if (this.searchTerm) {
        const hay = `${c.descricao} ${c.categoria}`.toLowerCase();
        if (!hay.includes(this.searchTerm)) return false;
      }

      if (c.tipoCadastro === 'INCOME') entradas += c.valor;
      else saidas += c.valor;

      return true;
    });

    this.totalEntradas = entradas;
    this.totalSaidas = saidas;
  }
}
