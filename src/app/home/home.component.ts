import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Conta, ContaService } from './conta.service';
import { MatDialog } from '@angular/material/dialog';
import { DialogContaFormComponent } from './dialog-conta-form/dialog-conta-form.component';
import { ChartConfiguration, ChartData } from 'chart.js'; // Import do Chart.js
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { finalize, Observable } from 'rxjs'; // Importar Observable
import { NotificationService } from '../shared/notification.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../shared/confirm-dialog/confirm-dialog.component';
import { Tarefa, TarefaService } from '../tarefas/tarefa.service';
import DataLabelsPlugin from 'chartjs-plugin-datalabels'; // Opcional, para valores no gráfico

@Component({
 selector: 'app-home',
 templateUrl: './home.component.html',
 styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, AfterViewInit {

 // --- Variáveis do Gráfico de Pizza ---
// --- GRÁFICO DE PIZZA (Despesas) ATUALIZADO ---
public pieChartOptions: ChartConfiguration<'doughnut'>['options'] = { 
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%', // AGORA O 'cutout' É RECONHECIDO
    plugins: {
      legend: {
        display: true,
        position: 'right', 
        labels: {
          boxWidth: 12,
          font: { size: 12 }
        }
      },
      tooltip: { 
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleFont: { size: 14 },
        bodyFont: { size: 12 },
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.raw as number;
            const formattedValue = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
            return ` ${label}: ${formattedValue}`;
          }
        }
      },
      //Opcional: Para mostrar valores DENTRO do gráfico (requer 'npm install chartjs-plugin-datalabels')
      datalabels: {
        formatter: (value, ctx) => {
          let sum = 0;
          let dataArr = ctx.chart.data.datasets[0].data;
          dataArr.map(data => sum += (data as number));
          let percentage = (value*100 / sum).toFixed(1)+"%";
          return percentage;
        },
        color: '#fff',
      }
    }
  };
 public pieChartData: ChartData<'doughnut'> = {
   labels: ['Carregando...'],
   datasets: [{ data: [1] }]
 };
 // ---------------------------

// --- GRÁFICO DE BARRAS (Receita/Despesa) ATUALIZADO ---
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { display: false }, // Remove linhas de grade verticais
        ticks: { font: { size: 12 } }
      },
      y: {
        min: 0,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)' // Linhas de grade horizontais mais suaves
        },
        ticks: { font: { size: 12 } }
      }
    },
    elements: {
      bar: {
        borderRadius: 4, // --- Barras arredondadas ---
        borderSkipped: false, // Garante que todos os lados sejam arredondados
      }
    },
    plugins: {
      legend: { display: true, position: 'bottom' }, // Legenda abaixo
      tooltip: { // Tooltips customizados
         backgroundColor: 'rgba(0, 0, 0, 0.8)',
         callbacks: {
           label: (context) => {
            const label = context.dataset.label || '';
            const value = context.raw as number;
            const formattedValue = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
            return ` ${label}: ${formattedValue}`;
           }
         }
      }
    }
  };
 public barChartData: ChartData<'bar'> = {
   labels: ['Carregando...'],
   datasets: [
     { data: [], label: 'Receitas Pagas', backgroundColor: 'rgba(75, 192, 192, 0.8)' },
     { data: [], label: 'Despesas Pagas', backgroundColor: 'rgba(255, 99, 132, 0.8)' }
   ]
 };
// --- GRÁFICO DE LINHA (Evolução Saldo) ATUALIZADO ---
  public lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 12 } }
      },
      y: {
        grid: { color: 'rgba(0, 0, 0, 0.05)' },
        ticks: { font: { size: 12 } }
      }
    },
    elements: {
      line: {
        tension: 0.4, // --- Linha curvada (suave) ---
        borderColor: '#0A2342' // Cor primária do tema
      },
      point: { // Estilo dos pontos
        radius: 3,
        backgroundColor: '#0A2342',
        hoverRadius: 6
      }
    },
    plugins: {
      legend: { display: false }, // Sem legenda para gráfico de linha único
      tooltip: {
         backgroundColor: 'rgba(0, 0, 0, 0.8)',
         callbacks: {
           label: (context) => {
            const label = 'Saldo';
            const value = context.raw as number;
            const formattedValue = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
            return ` ${label}: ${formattedValue}`;
           }
         }
      }
    }
  };
  public lineChartData: ChartData<'line'> = {
    labels: [],
    datasets: [{ 
      data: [], 
      label: 'Saldo Acumulado', 
      fill: 'origin', // Preenche a área abaixo da linha
      borderColor: 'rgb(54, 162, 235)',
      backgroundColor: 'rgba(54, 162, 235, 0.3)',
      tension: 0.1 // Curva suave
    }]
  };
 // ---------------------------------
  tarefasPendentesHome: Tarefa[] = [];
  isLoadingTarefas: boolean = true;
 // --- Propriedades do Dashboard ---
 receitaMensal: number = 0;
 despesaMensal: number = 0;
 contasAPagar: number = 0;
 contasAReceber: number = 0;
 recebimentoProximoMes: number = 0;
 custoProximoMes: number = 0;
 isLoading: boolean = true;
 
 // --- Propriedades do Filtro ---
 filterForm!: FormGroup;
 todasAsContas: Conta[] = [];

 // --- Propriedades das Listas ---
 contasAPagarNoPeriodo: Conta[] = [];
 contasAReceberNoPeriodo: Conta[] = [];
 contasPagasNoPeriodo: Conta[] = [];

 // --- Propriedades da Tabela ---
 displayedColumns: string[] = ['dataRegistro', 'descricao', 'valor', 'categoria', 'pagamento', 'acoes'];
 dataSource = new MatTableDataSource<Conta>([]);


 hoje: Date = new Date();
 @ViewChild(MatPaginator) paginator!: MatPaginator;
 @ViewChild(MatSort) sort!: MatSort;

 constructor(
   private contaService: ContaService,
   private dialog: MatDialog,
   private fb: FormBuilder,
   private notificationService: NotificationService,
   private tarefaService: TarefaService
 ) { }

 ngOnInit(): void {
   const hoje = new Date();
   const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
   const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

   this.filterForm = this.fb.group({
     startDate: [primeiroDia],
     endDate: [ultimoDia]
   });

   this.fetchTodasContas();
   this.loadTarefasHome();
 }

 ngAfterViewInit() {
   this.dataSource.paginator = this.paginator;
   this.dataSource.sort = this.sort;
 }

 // --- 5. NOVA FUNÇÃO PARA CARREGAR TAREFAS NA HOME ---
  loadTarefasHome(): void {
    this.isLoadingTarefas = true;
    this.tarefaService.getTarefas()
      .pipe(finalize(() => this.isLoadingTarefas = false))
      .subscribe(tarefas => {
        // Filtra apenas as pendentes e ordena por data (mais próximas primeiro)
        this.tarefasPendentesHome = tarefas
          .filter(t => !t.concluida)
          .sort((a, b) => {
            if (a.dataVencimento && b.dataVencimento) {
              return new Date(a.dataVencimento).getTime() - new Date(b.dataVencimento).getTime();
            }
            if (a.dataVencimento) return -1; // Com data vêm primeiro
            if (b.dataVencimento) return 1;
            return 0;
          });
      });
  }

  // --- 6. COPIE A LÓGICA DE 'toggleConcluida' E 'deleteTarefa' ---
  // (Adaptados para recarregar a lista local 'loadTarefasHome')

  toggleConcluida(tarefa: Tarefa): void {
    const novoStatus = !tarefa.concluida;
    
    this.tarefaService.updateTarefa(tarefa.id, { concluida: novoStatus })
      .subscribe({
        next: (tarefaAtualizada) => {
          this.notificationService.showSuccess(`Tarefa ${novoStatus ? 'concluída' : 'marcada como pendente'}.`);
          // Recarrega AMBAS as listas (Tarefas e Finanças, pois status mudou)
          this.loadTarefasHome(); 
          // Se uma tarefa paga/recebe algo, recalcular o dashboard é bom
          this.fetchTodasContas(); // Recalcula o dashboard
        },
        error: (err) => {
          this.notificationService.showError('Erro ao atualizar tarefa.');
        }
      });
  }

  deleteTarefa(tarefa: Tarefa): void {
    // Reutilizando o Dialog de Confirmação que já criamos!
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { 
        title: 'Deletar Tarefa',
        message: `Tem certeza que deseja deletar a tarefa "${tarefa.descricao}"?`,
        confirmText: 'Deletar'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.tarefaService.deleteTarefa(tarefa.id)
          .subscribe({
            next: () => {
              this.notificationService.showSuccess('Tarefa deletada.');
              this.loadTarefasHome(); // Recarrega só a lista de tarefas
            },
            error: (err) => this.notificationService.showError('Erro ao deletar tarefa.')
          });
      }
    });
  }

 fetchTodasContas(): void {
   this.isLoading = true;
   this.contaService.getContas().subscribe(contasRecebidas => {
     this.todasAsContas = contasRecebidas;
     this.calcularDashboard();
     this.fetchSaldoEvolucao();
     this.isLoading = false;
   });
 }
fetchSaldoEvolucao(): void {
    const { startDate, endDate } = this.filterForm.value; // Pega datas do filtro
    this.contaService.getSaldoEvolucao(startDate, endDate).subscribe(saldoPontos => {
       this.atualizarGraficoLinha(saldoPontos);
    });
  }

  atualizarGraficoLinha(saldoPontos: { data: string, saldo: number }[]): void {
    if (!saldoPontos || saldoPontos.length === 0) { /* ... */ }
    
    const labels = saldoPontos.map(p => { /* ... */ });
    const data = saldoPontos.map(p => p.saldo);

    // Atualiza os dados
    this.lineChartData = {
      labels: labels,
      datasets: [{ 
        data: data, 
        label: 'Saldo Acumulado', 
        fill: 'origin', 
        borderColor: '#0A2342', // Cor Primária
        backgroundColor: 'rgba(10, 35, 66, 0.1)', // Cor primária com transparência
        tension: 0.4 // Garante a curva
      }]
    };
  }
 calcularDashboard(): void {
   this.isLoading = true;

   const { startDate, endDate } = this.filterForm.value;
   const dataInicio = new Date(startDate.setHours(0, 0, 0, 0));
   const dataFim = new Date(endDate.setHours(23, 59, 59, 999));
   
   // Zera cálculos
   this.receitaMensal = 0;
   this.despesaMensal = 0;
   this.contasAPagar = 0;
   this.contasAReceber = 0;
   this.recebimentoProximoMes = 0;
   this.custoProximoMes = 0;
   
   // Limpa arrays
   const arrayContasTabela: Conta[] = [];
   this.contasAPagarNoPeriodo = [];
   this.contasAReceberNoPeriodo = [];
   this.contasPagasNoPeriodo = [];
   const gastosPorCategoria = new Map<string, number>();
   const fluxoPorMes: { [key: string]: { receitas: number; despesas: number } } = {};

   const hoje = new Date();
   const proximoMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1);
   const mesSeguinte = new Date(hoje.getFullYear(), hoje.getMonth() + 2, 0);

   for (const conta of this.todasAsContas) {
     const dataConta = new Date(conta.dataRegistro);
     const noPeriodo = (dataConta >= dataInicio && dataConta <= dataFim);
     
     if (noPeriodo) {
       arrayContasTabela.push(conta);

       if (conta.tipoCadastro === 'INCOME') {
         if (conta.pagamento) {
           this.receitaMensal += conta.valor;
           this.contasPagasNoPeriodo.push(conta);
         } else {
           this.contasAReceber += conta.valor;
           this.contasAReceberNoPeriodo.push(conta);
         }
       } else if (conta.tipoCadastro === 'EXPENSE') {
         if (conta.pagamento) {
           this.despesaMensal += conta.valor;
           this.contasPagasNoPeriodo.push(conta);
           const categoria = conta.categoria || 'Outros';
           const valorAtual = gastosPorCategoria.get(categoria) || 0;
           gastosPorCategoria.set(categoria, valorAtual + conta.valor);
         } else {
           this.contasAPagar += conta.valor;
           this.contasAPagarNoPeriodo.push(conta);
         }
       }
       // Alimenta gráfico de barras (apenas pagos no período)
       if (conta.pagamento) {
          const mesAno = `${dataConta.getFullYear()}-${(dataConta.getMonth() + 1).toString().padStart(2, '0')}`;
          if (!fluxoPorMes[mesAno]) {
            fluxoPorMes[mesAno] = { receitas: 0, despesas: 0 };
          }
          if (conta.tipoCadastro === 'INCOME') {
            fluxoPorMes[mesAno].receitas += conta.valor;
          } else if (conta.tipoCadastro === 'EXPENSE') {
            fluxoPorMes[mesAno].despesas += conta.valor;
          }
        }
     } // Fim if(noPeriodo)

     // Lógica Próximos Meses
     const noProximoMes = (dataConta >= proximoMes && dataConta <= mesSeguinte);
     if (noProximoMes && !conta.pagamento) {
       if (conta.tipoCadastro === 'INCOME') {
         this.recebimentoProximoMes += conta.valor;
       } else if (conta.tipoCadastro === 'EXPENSE') {
         this.custoProximoMes += conta.valor;
       }
     }
   } // Fim For Loop
   
   // Atualiza Tabela
   this.dataSource.data = arrayContasTabela;
   if (this.dataSource.paginator) { this.dataSource.paginator.firstPage(); }
   this.dataSource.sort = this.sort;

   // Atualiza Gráficos
   this.atualizarGraficoPizza(gastosPorCategoria);
   this.atualizarGraficoBarras(fluxoPorMes);

   this.isLoading = false;
 }

 atualizarGraficoPizza(gastosPorCategoria: Map<string, number>): void {
   if (gastosPorCategoria.size === 0) {
     this.pieChartData = {
       labels: ['Nenhuma despesa paga no período'],
       datasets: [{ data: [1], backgroundColor: ['#DDD'] }]
     };
     return;
   }
   this.pieChartData = {
     labels: Array.from(gastosPorCategoria.keys()),
     datasets: [{
       data: Array.from(gastosPorCategoria.values()),
       backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'],
     }]
   };
 }

 atualizarGraficoBarras(fluxoPorMes: { [key: string]: { receitas: number; despesas: number } }): void {
   const mesesOrdenados = Object.keys(fluxoPorMes).sort();

   if (mesesOrdenados.length === 0) {
     this.barChartData = {
       labels: ['Nenhum dado no período'],
       datasets: [
         { data: [], label: 'Receitas Pagas' }, { data: [], label: 'Despesas Pagas' }
       ]};
     return;
   }
   const labelsFormatados = mesesOrdenados.map(mesAno => {
     const [ano, mes] = mesAno.split('-');
     const dataLabel = new Date(parseInt(ano), parseInt(mes) - 1, 1);
     return dataLabel.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
   });
   this.barChartData = {
     labels: labelsFormatados,
     datasets: [
       { 
         data: mesesOrdenados.map(mes => fluxoPorMes[mes].receitas), 
         label: 'Receitas Pagas', backgroundColor: 'rgba(75, 192, 192, 0.8)' 
       },
       { 
         data: mesesOrdenados.map(mes => fluxoPorMes[mes].despesas), 
         label: 'Despesas Pagas', backgroundColor: 'rgba(255, 99, 132, 0.8)'
       }
     ]
   };
 }

 // --- Métodos de Ação ---
 abrirModalReceita(): void { this.abrirFormularioConta('INCOME'); }
 abrirModalDespesa(): void { this.abrirFormularioConta('EXPENSE'); }

 abrirFormularioConta(tipo: 'INCOME' | 'EXPENSE', conta?: Conta): void {
   const dialogRef = this.dialog.open(DialogContaFormComponent, {
     width: '450px',
     data: { tipoCadastro: tipo, conta: conta }
   });
   dialogRef.afterClosed().subscribe(result => {
     if (result === 'success') { this.fetchTodasContas(); }
   });
 }

deletarConta(conta: Conta): void {
    
    let servicoChamado: Observable<any>;
    let dialogData: ConfirmDialogData; // Usa a interface para os dados do dialog

    if (conta.isParcelado && conta.idCompra) {
      dialogData = {
        title: 'Confirmar Exclusão de Parcelamento',
        message: `Esta é uma conta parcelada (${conta.parcelaAtual}/${conta.parcelasTotal}). Deseja deletar TODAS as parcelas relacionadas a "${conta.descricao.replace(/ \(Parcela.*\)$/, '')}"?`, // Remove o sufixo da parcela da mensagem
        confirmText: 'Deletar Todas',
        cancelText: 'Cancelar'
      };
      servicoChamado = this.contaService.deleteParcelamento(conta.id); 
    } else {
      dialogData = {
        title: 'Confirmar Exclusão',
        message: `Tem certeza que deseja deletar "${conta.descricao}"?`,
        confirmText: 'Deletar',
        cancelText: 'Cancelar'
      };
      servicoChamado = this.contaService.deleteConta(conta.id); 
    }

    // 2. Abre o Dialog de Confirmação
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px', // Largura do dialog
      data: dialogData  // Passa título e mensagem
    });

    // 3. Escuta o resultado do Dialog
    dialogRef.afterClosed().subscribe(result => {
      // Se o usuário clicou em "Confirmar" (result === true)
      if (result === true) { 
        // Chama o serviço de deleção (seja o normal ou o de parcelamento)
        servicoChamado.subscribe({
          next: (response) => {
            const successMessage = response?.message || 'Operação realizada com sucesso!';
            this.notificationService.showSuccess(successMessage);
            this.fetchTodasContas(); 
          },
          error: (err) => {
            this.notificationService.showError('Erro ao deletar.');
            console.error(err);
          }
        });
      }
      // Se clicou em "Cancelar" (result === false ou undefined), não faz nada.
    });
  }
  
 editarConta(conta: Conta): void {
   this.abrirFormularioConta(conta.tipoCadastro, conta);
 }

 togglePagamentoConta(conta: Conta): void {
    this.isLoading = true; 
this.contaService.togglePagamento(conta.id).subscribe({
      next: (contaAtualizada) => {
        // (Opcional) Notificação de sucesso ao mudar status
        this.notificationService.showSuccess(`Status de "${conta.descricao}" atualizado.`); 
        const index = this.todasAsContas.findIndex(c => c.id === conta.id);
        if (index !== -1) { this.todasAsContas[index] = contaAtualizada; }
        this.calcularDashboard(); 
      },
      error: (err) => {
        // Use showError()
        this.notificationService.showError('Erro ao atualizar o status.'); 
        console.error(err);
        this.isLoading = false; 
      }
    });
  }
}