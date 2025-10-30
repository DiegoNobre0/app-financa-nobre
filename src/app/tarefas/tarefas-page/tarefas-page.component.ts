// src/app/tarefas/tarefas-page/tarefas-page.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Tarefa, TarefaService } from '../tarefa.service';
import { NotificationService } from '../../shared/notification.service';
import { finalize } from 'rxjs/operators';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/confirm-dialog/confirm-dialog.component';
@Component({
  selector: 'app-tarefas-page',
  templateUrl: './tarefas-page.component.html',
  styleUrls: ['./tarefas-page.component.scss']
})
export class TarefasPageComponent implements OnInit {

  tarefaForm!: FormGroup;
  isLoading: boolean = true; // Para carregar a lista
  isSubmitting: boolean = false; // Para o formulário

  tarefasPendentes: Tarefa[] = [];
  tarefasConcluidas: Tarefa[] = [];

  constructor(
    private fb: FormBuilder,
    private tarefaService: TarefaService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    // 1. Inicializa o formulário de nova tarefa
    this.tarefaForm = this.fb.group({
      descricao: ['', Validators.required],
      dataVencimento: [null]
    });

    // 2. Carrega a lista de tarefas
    this.loadTarefas();
  }

  loadTarefas(): void {
    this.isLoading = true;
    this.tarefaService.getTarefas()
      .pipe(finalize(() => this.isLoading = false))
      .subscribe(tarefas => {
        // 3. Separa as tarefas em duas listas
        this.tarefasPendentes = tarefas.filter(t => !t.concluida);
        this.tarefasConcluidas = tarefas.filter(t => t.concluida);
      });
  }

  // 4. Método para adicionar nova tarefa
  onSubmit(): void {
    if (this.tarefaForm.invalid) {
      return;
    }
    this.isSubmitting = true;

    this.tarefaService.createTarefa(this.tarefaForm.value)
      .pipe(finalize(() => this.isSubmitting = false))
      .subscribe({
        next: (novaTarefa) => {
          this.notificationService.showSuccess('Tarefa adicionada!');
          this.tarefasPendentes.push(novaTarefa); // Adiciona na lista de pendentes
          this.tarefaForm.reset(); // Limpa o formulário
        },
        error: (err) => this.notificationService.showError('Erro ao adicionar tarefa.')
      });
  }

  // 5. Método para (des)marcar tarefa como concluída
  toggleConcluida(tarefa: Tarefa): void {
    const novoStatus = !tarefa.concluida; // Inverte o status
    
    // Atualiza apenas o campo 'concluida'
    this.tarefaService.updateTarefa(tarefa.id, { concluida: novoStatus })
      .subscribe({
        next: () => {
          this.notificationService.showSuccess(`Tarefa ${novoStatus ? 'concluída' : 'marcada como pendente'}.`);
          // Recarrega as listas para mover a tarefa
          this.loadTarefas(); 
        },
        error: (err) => this.notificationService.showError('Erro ao atualizar tarefa.')
      });
  }
// --- MÉTODO deleteTarefa ATUALIZADO ---
  deleteTarefa(tarefa: Tarefa): void {
    // 4. Configura o dialog
    const dialogData: ConfirmDialogData = {
      title: 'Deletar Tarefa',
      message: `Tem certeza que deseja deletar a tarefa "${tarefa.descricao}"?`,
      confirmText: 'Deletar'
    };

    // 5. Abre o dialog
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: dialogData
    });

    // 6. Escuta o resultado
    dialogRef.afterClosed().subscribe(result => {
      if (result === true) { // Se o usuário confirmou
        this.tarefaService.deleteTarefa(tarefa.id)
          .subscribe({
            next: () => {
              this.notificationService.showSuccess('Tarefa deletada.');
              this.loadTarefas(); // Recarrega as listas
            },
            error: (err) => this.notificationService.showError('Erro ao deletar tarefa.')
          });
      }
    });
  }
}