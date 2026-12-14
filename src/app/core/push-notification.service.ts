import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { SwPush } from '@angular/service-worker';
import { firstValueFrom, Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { PushDevice } from './models';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationService {
  private readonly apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private swPush: SwPush,
    private router: Router
  ) {
    if (this.swPush.isEnabled) {
      this.swPush.notificationClicks.subscribe(({ notification }) => {
        const url = notification?.data?.url;
        if (typeof url === 'string' && url.startsWith('/')) {
          this.router.navigateByUrl(url);
        }
      });
    }
  }

  public get isPushSupported(): boolean {
    return this.swPush.isEnabled && typeof Notification !== 'undefined';
  }

  public get permissionState(): NotificationPermission | 'unsupported' {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission;
  }

  public getVapidConfig(): Observable<{ publicKey: string | null; enabled: boolean }> {
    return this.http
      .get<{ publicKey: string | null; enabled: boolean }>(`${this.apiUrl}/push/vapid-public-key`)
      .pipe(catchError(() => of({ publicKey: null, enabled: false })));
  }

  public listDevices(): Observable<PushDevice[]> {
    return this.http
      .get<PushDevice[]>(`${this.apiUrl}/push/devices`)
      .pipe(catchError(() => of([])));
  }

  public async enablePush(deviceLabel?: string): Promise<void> {
    if (!this.isPushSupported) {
      throw new Error(
        'Notificações Push exigem o app publicado em HTTPS e instalado na Tela de Início (iOS 16.4+).'
      );
    }

    const config = await firstValueFrom(this.getVapidConfig());
    if (!config.enabled || !config.publicKey) {
      throw new Error('Chaves VAPID não configuradas no backend.');
    }

    const sub = await this.swPush.requestSubscription({
      serverPublicKey: config.publicKey,
    });

    const json = sub.toJSON();
    if (!json.endpoint || !json.keys?.['p256dh'] || !json.keys?.['auth']) {
      throw new Error('Não foi possível obter a assinatura Push do navegador.');
    }

    const label = deviceLabel || this.detectDeviceLabel();
    await firstValueFrom(
      this.http.post(`${this.apiUrl}/push/subscribe`, {
        endpoint: json.endpoint,
        keys: {
          p256dh: json.keys['p256dh'],
          auth: json.keys['auth'],
        },
        deviceLabel: label,
      })
    );
  }

  public async disablePush(): Promise<void> {
    const active = await firstValueFrom(this.swPush.subscription);
    if (active?.endpoint) {
      await firstValueFrom(
        this.http.request('DELETE', `${this.apiUrl}/push/unsubscribe`, {
          body: { endpoint: active.endpoint },
        })
      ).catch(() => undefined);
    }
    if (this.swPush.isEnabled) {
      await this.swPush.unsubscribe().catch(() => undefined);
    }
  }

  public sendTest(): Observable<{ sent: number; failed: number; totalDevices: number }> {
    return this.http.post<{ sent: number; failed: number; totalDevices: number }>(
      `${this.apiUrl}/push/test`,
      {}
    );
  }

  private detectDeviceLabel(): string {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    if (/iPhone/i.test(ua)) return 'iPhone';
    if (/iPad/i.test(ua)) return 'iPad';
    if (/Android/i.test(ua)) return 'Android';
    return 'Navegador';
  }
}
