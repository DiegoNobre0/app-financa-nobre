import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

// Interface para os dados que o dialog recebe
export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string; // Texto do botão de confirmação (opcional)
  cancelText?: string; // Texto do botão de cancelar (opcional)
}

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss']
})
export class ConfirmDialogComponent {

  // Define valores padrão se não forem passados
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;

  constructor(
    // Referência ao próprio dialog
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    // Injeta os dados (título, mensagem)
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {
    this.title = data.title || 'Confirmação'; // Título padrão
    this.message = data.message;
    this.confirmText = data.confirmText || 'Confirmar'; // Texto padrão
    this.cancelText = data.cancelText || 'Cancelar';   // Texto padrão
  }

  // Método chamado ao clicar em Cancelar (fecha sem retornar valor ou false)
  onCancel(): void {
    this.dialogRef.close(false); 
  }

  // Método chamado ao clicar em Confirmar (fecha retornando true)
  onConfirm(): void {
    this.dialogRef.close(true); 
  }
}