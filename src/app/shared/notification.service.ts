import { Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  constructor(private toastController: ToastController) {}

  public showSuccess(message: string): void {
    void this.present(message, 'success', 2600);
  }

  public showError(message: string): void {
    void this.present(message, 'danger', 4200);
  }

  public showWarning(message: string): void {
    void this.present(message, 'warning', 3600);
  }

  private async present(
    message: string,
    color: 'success' | 'danger' | 'warning',
    duration: number
  ): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration,
      color,
      position: 'top',
      buttons: [{ text: 'OK', role: 'cancel' }],
    });
    await toast.present();
  }
}
