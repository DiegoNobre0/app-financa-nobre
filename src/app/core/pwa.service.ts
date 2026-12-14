import { Injectable } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { ToastController } from '@ionic/angular';
import { BehaviorSubject } from 'rxjs';
import { filter } from 'rxjs/operators';

const BANNER_DISMISSED_KEY = 'financa_ios_install_dismissed';

@Injectable({
  providedIn: 'root',
})
export class PwaService {
  private showIosBannerSubject = new BehaviorSubject<boolean>(false);
  public readonly showIosBanner$ = this.showIosBannerSubject.asObservable();

  public readonly isIos: boolean;
  public readonly isStandalone: boolean;

  constructor(
    private swUpdate: SwUpdate,
    private toastController: ToastController
  ) {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
    const isTouchMac =
      typeof navigator !== 'undefined' &&
      navigator.platform === 'MacIntel' &&
      navigator.maxTouchPoints > 1;
    this.isIos = /iphone|ipad|ipod/.test(ua) || isTouchMac;

    const navAny = typeof navigator !== 'undefined' ? (navigator as unknown as { standalone?: boolean }) : {};
    const displayStandalone =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches;

    this.isStandalone = Boolean(navAny.standalone) || displayStandalone;

    const dismissed =
      typeof localStorage !== 'undefined' && localStorage.getItem(BANNER_DISMISSED_KEY) === 'true';

    if (this.isIos && !this.isStandalone && !dismissed) {
      this.showIosBannerSubject.next(true);
    }

    this.listenForUpdates();
  }

  public dismissIosBanner(): void {
    this.showIosBannerSubject.next(false);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(BANNER_DISMISSED_KEY, 'true');
    }
  }

  private listenForUpdates(): void {
    if (!this.swUpdate.isEnabled) return;

    this.swUpdate.versionUpdates
      .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
      .subscribe(async () => {
        const toast = await this.toastController.create({
          message: 'Nova versão do app disponível.',
          position: 'top',
          color: 'primary',
          duration: 8000,
          buttons: [
            {
              text: 'Atualizar',
              handler: () => {
                document.location.reload();
              },
            },
          ],
        });
        await toast.present();
      });
  }
}
