import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { FamilyMember, Tarefa } from '../../core/models';
import { NotificationService } from '../../shared/notification.service';
import { UserService } from '../../user.service';
import { TarefaService } from '../tarefa.service';

@Component({
  selector: 'app-tarefas-page',
  templateUrl: './tarefas-page.component.html',
  styleUrls: ['./tarefas-page.component.scss'],
})
export class TarefasPageComponent implements OnInit, OnDestroy {
  tarefaForm!: FormGroup;
  isLoading = true;
  isSubmitting = false;

  tarefasPendentes: Tarefa[] = [];
  tarefasConcluidas: Tarefa[] = [];
  members: FamilyMember[] = [];
  private subs = new Subscription();

  constructor(
    private fb: FormBuilder,
    private tarefaService: TarefaService,
    private userService: UserService,
    private notificationService: NotificationService,
    private alertCtrl: AlertController
  ) {}

  ngOnInit(): void {
    this.tarefaForm = this.fb.group({
      descricao: ['', Validators.required],
      dataVencimento: [''],
      assignedToUserId: [''],
    });

    this.subs.add(
      this.userService.currentUser$.subscribe((user) => {
        this.members = user?.family?.members ?? [];
      })
    );
    this.subs.add(this.tarefaService.tarefasChanged$.subscribe(() => this.loadTarefas()));
    this.loadTarefas();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  public onRefresh(event: CustomEvent): void {
    this.loadTarefas(() => (event.target as HTMLIonRefresherElement)?.complete());
  }

  public loadTarefas(done?: () => void): void {
    this.isLoading = true;
    this.tarefaService
      .getTarefas()
      .pipe(
        finalize(() => {
          this.isLoading = false;
          done?.();
        })
      )
      .subscribe((tarefas) => {
        this.tarefasPendentes = tarefas.filter((t) => !t.concluida);
        this.tarefasConcluidas = tarefas.filter((t) => t.concluida);
      });
  }

  public onSubmit(): void {
    if (this.tarefaForm.invalid) return;
    this.isSubmitting = true;
    const v = this.tarefaForm.value;

    this.tarefaService
      .createTarefa({
        descricao: v.descricao,
        dataVencimento: v.dataVencimento || null,
        assignedToUserId: v.assignedToUserId || null,
      })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          this.notificationService.showSuccess('Tarefa adicionada!');
          this.tarefaForm.reset({ descricao: '', dataVencimento: '', assignedToUserId: '' });
        },
        error: () => this.notificationService.showError('Erro ao adicionar tarefa.'),
      });
  }

  public toggleConcluida(tarefa: Tarefa): void {
    const novoStatus = !tarefa.concluida;
    this.tarefaService.updateTarefa(tarefa.id, { concluida: novoStatus }).subscribe({
      next: () =>
        this.notificationService.showSuccess(
          novoStatus ? 'Tarefa concluída!' : 'Tarefa reaberta.'
        ),
      error: () => this.notificationService.showError('Erro ao atualizar tarefa.'),
    });
  }

  public async deleteTarefa(tarefa: Tarefa): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Excluir tarefa',
      message: `Remover "${tarefa.descricao}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => {
            this.tarefaService.deleteTarefa(tarefa.id).subscribe({
              next: () => this.notificationService.showSuccess('Tarefa removida.'),
              error: () => this.notificationService.showError('Erro ao remover tarefa.'),
            });
          },
        },
      ],
    });
    await alert.present();
  }
}
