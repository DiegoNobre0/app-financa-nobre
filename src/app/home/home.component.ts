import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { forkJoin, merge, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { AlertsStateService } from '../core/alerts-state.service';
import { getCategoryMeta } from '../core/categories';
import { toLocalDateString, toUtcCalendarDateString } from '../core/format-utils';
import { Conta, FamilyMember, OrcamentoResumo, Tarefa } from '../core/models';
import { PrivacyService } from '../core/privacy.service';
import { PlanejamentoService } from '../planejamento/planejamento.service';
import { ContaActionsService } from '../shared/conta-actions.service';
import { NotificationService } from '../shared/notification.service';
import { TarefaService } from '../tarefas/tarefa.service';
import { UserService } from '../user.service';
import { ContaService } from './conta.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {
  public currentDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  public selectedScope = 'ALL';
  public familyName = 'Nobre Finanças';
  public members: FamilyMember[] = [];

  public todasAsContas: Conta[] = [];
  public contasMesFiltradas: Conta[] = [];
  public proximosVencimentos: Conta[] = [];
  public orcamentos: OrcamentoResumo[] = [];
  public tarefasPendentes: Tarefa[] = [];

  public receitaPaga = 0;
  public despesaPaga = 0;
  public contasAPagar = 0;
  public contasAReceber = 0;
  public saldoRealizado = 0;
  public saldoPrevisto = 0;

  public isLoading = true;
  private subs = new Subscription();
  private generatedMonths = new Set<string>();

  public pieChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: { boxWidth: 10, padding: 12, font: { size: 11 } },
      },
    },
  };
  public pieChartData: ChartData<'doughnut'> = {
    labels: ['Sem despesas'],
    datasets: [{ data: [1], backgroundColor: ['#E2E8F0'] }],
  };

  public lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 }, maxTicksLimit: 6 } },
      y: { grid: { color: 'rgba(15, 23, 42, 0.06)' }, ticks: { font: { size: 11 } } },
    },
    elements: {
      line: { tension: 0.35, borderColor: '#0F172A', borderWidth: 2.5 },
      point: { radius: 2, hoverRadius: 5, backgroundColor: '#0F172A' },
    },
    plugins: {
      legend: { display: false },
    },
  };
  public lineChartData: ChartData<'line'> = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Saldo',
        fill: true,
        borderColor: '#0F172A',
        backgroundColor: 'rgba(14, 165, 233, 0.14)',
      },
    ],
  };

  constructor(
    private contaService: ContaService,
    private planejamentoService: PlanejamentoService,
    private tarefaService: TarefaService,
    private userService: UserService,
    private alertsState: AlertsStateService,
    public privacy: PrivacyService,
    public contaActions: ContaActionsService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.subs.add(
      this.userService.currentUser$.subscribe((user) => {
        if (user?.family) {
          this.familyName = user.family.name;
          this.members = user.family.members ?? [];
        }
      })
    );

    this.subs.add(
      merge(
        this.contaService.contasChanged$,
        this.planejamentoService.planejamentoChanged$
      )
        .pipe(debounceTime(50))
        .subscribe(() => this.loadAll())
    );
    this.subs.add(this.tarefaService.tarefasChanged$.subscribe(() => this.loadTarefas()));

    this.loadAll();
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
    return this.currentDate.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    });
  }

  public changeMonth(delta: number): void {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() + delta,
      1
    );
    this.loadAll();
  }

  public onScopeChange(value: unknown): void {
    this.selectedScope = typeof value === 'string' ? value : 'ALL';
    this.recomputeDashboard();
    this.loadSaldoEvolucao();
  }

  public onRefresh(event: CustomEvent): void {
    this.generatedMonths.delete(this.selectedMesKey);
    this.loadAll(() => (event.target as HTMLIonRefresherElement)?.complete());
  }

  public loadAll(done?: () => void): void {
    const mes = this.selectedMesKey;
    this.isLoading = true;

    const finishLoad = () => {
      forkJoin({
        contas: this.contaService.getContas(),
        orcamentos: this.planejamentoService.getOrcamentos(mes),
        tarefas: this.tarefaService.getTarefas(),
      }).subscribe({
        next: ({ contas, orcamentos, tarefas }) => {
          this.todasAsContas = contas;
          this.orcamentos = orcamentos;
          this.tarefasPendentes = tarefas.filter((t) => !t.concluida);
          this.alertsState.updateFromContas(contas);
          this.alertsState.updateFromOrcamentos(orcamentos);
          this.recomputeDashboard();
          this.loadSaldoEvolucao();
          this.isLoading = false;
          done?.();
        },
        error: () => {
          this.isLoading = false;
          done?.();
        },
      });
    };

    if (!this.generatedMonths.has(mes)) {
      this.generatedMonths.add(mes);
      this.planejamentoService.gerarMes(mes).subscribe(() => finishLoad());
    } else {
      finishLoad();
    }
  }

  public loadTarefas(): void {
    this.tarefaService.getTarefas().subscribe((tarefas) => {
      this.tarefasPendentes = tarefas.filter((t) => !t.concluida);
    });
  }

  public toggleTarefa(tarefa: Tarefa): void {
    this.tarefaService.updateTarefa(tarefa.id, { concluida: true }).subscribe({
      next: () => {
        this.notificationService.showSuccess('Tarefa concluída!');
      },
      error: () => this.notificationService.showError('Erro ao atualizar tarefa.'),
    });
  }

  public getMemberLabel(conta: Conta): string {
    if (conta.responsavelScope === 'CASA') return 'Casa';
    return conta.responsavelUser?.displayName || conta.responsavelUser?.name || 'Individual';
  }

  public getMemberColor(conta: Conta): string {
    if (conta.responsavelScope === 'CASA') return '#0EA5E9';
    return conta.responsavelUser?.avatarColor || '#0F172A';
  }

  public getCategoryEmoji(categoria: string): string {
    return getCategoryMeta(categoria).emoji;
  }

  public getOrcamentoColor(status: string): string {
    if (status === 'EXCEEDED') return 'danger';
    if (status === 'WARNING') return 'warning';
    return 'success';
  }

  public isVencida(conta: Conta): boolean {
    return toUtcCalendarDateString(conta.dataRegistro) < toLocalDateString(new Date());
  }

  private matchesScope(conta: Conta): boolean {
    if (this.selectedScope === 'ALL') return true;
    if (this.selectedScope === 'CASA') return conta.responsavelScope === 'CASA';
    return (
      conta.responsavelScope === 'INDIVIDUAL' &&
      conta.responsavelUserId === this.selectedScope
    );
  }

  private recomputeDashboard(): void {
    const start = new Date(
      Date.UTC(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1, 0, 0, 0, 0)
    );
    const end = new Date(
      Date.UTC(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0, 23, 59, 59, 999)
    );

    this.receitaPaga = 0;
    this.despesaPaga = 0;
    this.contasAPagar = 0;
    this.contasAReceber = 0;

    const filteredMonth: Conta[] = [];
    const gastosPorCat = new Map<string, number>();

    for (const conta of this.todasAsContas) {
      if (!this.matchesScope(conta)) continue;
      const dt = new Date(conta.dataRegistro);
      if (dt < start || dt > end) continue;

      filteredMonth.push(conta);

      if (conta.tipoCadastro === 'INCOME') {
        if (conta.pagamento) {
          this.receitaPaga += conta.valor;
        } else {
          this.contasAReceber += conta.valor;
        }
      } else {
        if (conta.pagamento) {
          this.despesaPaga += conta.valor;
        } else {
          this.contasAPagar += conta.valor;
        }
        const cat = conta.categoria || 'Outros';
        gastosPorCat.set(cat, (gastosPorCat.get(cat) ?? 0) + conta.valor);
      }
    }

    this.contasMesFiltradas = filteredMonth;
    this.saldoRealizado = this.receitaPaga - this.despesaPaga;
    this.saldoPrevisto =
      this.receitaPaga + this.contasAReceber - (this.despesaPaga + this.contasAPagar);

    const limite7Dias = new Date();
    limite7Dias.setHours(23, 59, 59, 999);
    limite7Dias.setDate(limite7Dias.getDate() + 7);

    this.proximosVencimentos = this.todasAsContas
      .filter(
        (c) =>
          this.matchesScope(c) &&
          !c.pagamento &&
          c.tipoCadastro === 'EXPENSE' &&
          new Date(c.dataRegistro) <= limite7Dias
      )
      .sort((a, b) => new Date(a.dataRegistro).getTime() - new Date(b.dataRegistro).getTime())
      .slice(0, 5);

    this.updatePieChart(gastosPorCat);
  }

  private updatePieChart(gastosPorCat: Map<string, number>): void {
    if (gastosPorCat.size === 0) {
      this.pieChartData = {
        labels: ['Sem despesas no mês'],
        datasets: [{ data: [1], backgroundColor: ['#E2E8F0'] }],
      };
      return;
    }

    const entries = Array.from(gastosPorCat.entries()).sort((a, b) => b[1] - a[1]);
    this.pieChartData = {
      labels: entries.map(([cat]) => cat),
      datasets: [
        {
          data: entries.map(([, val]) => parseFloat(val.toFixed(2))),
          backgroundColor: entries.map(([cat]) => getCategoryMeta(cat).color),
          borderWidth: 0,
        },
      ],
    };
  }

  private loadSaldoEvolucao(): void {
    const start = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
    const end = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
    const respScope = this.selectedScope === 'CASA' ? 'CASA' : undefined;
    const respUserId =
      this.selectedScope !== 'ALL' && this.selectedScope !== 'CASA'
        ? this.selectedScope
        : undefined;

    this.contaService.getSaldoEvolucao(start, end, respScope, respUserId).subscribe((pontos) => {
      this.lineChartData = {
        labels: pontos.map((p) => {
          const [, m, d] = p.data.split('-');
          return `${d}/${m}`;
        }),
        datasets: [
          {
            data: pontos.map((p) => p.saldo),
            label: 'Saldo',
            fill: true,
            borderColor: '#0F172A',
            backgroundColor: 'rgba(14, 165, 233, 0.14)',
          },
        ],
      };
    });
  }
}
