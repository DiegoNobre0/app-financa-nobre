// src/app/shared/notification.service.ts
import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root' // Disponível globalmente
})
export class NotificationService {

  constructor(private snackBar: MatSnackBar) { }

  // Configuração padrão para os SnackBars
  private config: MatSnackBarConfig = {
    duration: 3000, // Duração em milissegundos (3 segundos)
    horizontalPosition: 'center', // Posição horizontal ('start', 'center', 'end', 'left', 'right')
    verticalPosition: 'bottom' // Posição vertical ('top', 'bottom')
  };

  // Método para mostrar mensagens de SUCESSO
  showSuccess(message: string): void {
    this.snackBar.open(message, 'Fechar', {
      ...this.config,
      panelClass: ['snackbar-success'] // Classe CSS para estilização (opcional)
    });
  }

  // Método para mostrar mensagens de ERRO
  showError(message: string): void {
    this.snackBar.open(message, 'Fechar', {
      ...this.config,
      duration: 5000, // Erros ficam visíveis por mais tempo
      panelClass: ['snackbar-error'] // Classe CSS para estilização (opcional)
    });
  }

  // Método para mostrar mensagens de AVISO (opcional)
  showWarning(message: string): void {
    this.snackBar.open(message, 'Fechar', {
      ...this.config,
      panelClass: ['snackbar-warning'] // Classe CSS para estilização (opcional)
    });
  }
}