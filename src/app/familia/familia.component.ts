import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../auth/auth.service';
import { FamilyInfo, PushDevice, UserProfile } from '../core/models';
import { getApiErrorMessage } from '../core/format-utils';
import { PushNotificationService } from '../core/push-notification.service';
import { PwaService } from '../core/pwa.service';
import { NotificationService } from '../shared/notification.service';
import { UserService } from '../user.service';

@Component({
  selector: 'app-familia',
  templateUrl: './familia.component.html',
  styleUrls: ['./familia.component.scss'],
})
export class FamiliaComponent implements OnInit, OnDestroy {
  profileForm!: FormGroup;
  familyForm!: FormGroup;
  passwordForm!: FormGroup;

  user: UserProfile | null = null;
  family: FamilyInfo | null = null;
  devices: PushDevice[] = [];
  vapidEnabled = false;

  isSavingProfile = false;
  isSavingFamily = false;
  isChangingPassword = false;
  isConfiguringPush = false;

  public readonly avatarColors = ['#0F172A', '#0EA5E9', '#10B981', '#EC4899', '#8B5CF6', '#F59E0B'];
  private subs = new Subscription();

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    private notificationService: NotificationService,
    public pushService: PushNotificationService,
    public pwa: PwaService
  ) {}

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      displayName: ['', Validators.required],
      avatarColor: ['#0F172A'],
      notifyPartnerActivity: [true],
    });

    this.familyForm = this.fb.group({
      name: ['', Validators.required],
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
    });

    this.subs.add(
      this.userService.currentUser$.subscribe((u) => {
        if (!u) return;
        this.user = u;
        this.family = u.family ?? null;
        this.profileForm.patchValue({
          displayName: u.displayName || u.name,
          avatarColor: u.avatarColor || '#0F172A',
          notifyPartnerActivity: u.notifyPartnerActivity ?? true,
        });
        if (u.family) {
          this.familyForm.patchValue({ name: u.family.name });
        }
      })
    );

    this.userService.fetchUserProfile(true).subscribe();
    this.refreshDevices();
    this.pushService.getVapidConfig().subscribe((cfg) => (this.vapidEnabled = cfg.enabled));
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  public refreshDevices(): void {
    this.pushService.listDevices().subscribe((list) => (this.devices = list));
  }

  public selectAvatarColor(color: string): void {
    this.profileForm.patchValue({ avatarColor: color });
  }

  public salvarPerfil(): void {
    if (this.profileForm.invalid) return;
    this.isSavingProfile = true;

    this.userService
      .updateUserProfile(this.profileForm.value)
      .pipe(finalize(() => (this.isSavingProfile = false)))
      .subscribe({
        next: () => this.notificationService.showSuccess('Perfil atualizado!'),
        error: () => this.notificationService.showError('Erro ao salvar perfil.'),
      });
  }

  public salvarFamilia(): void {
    if (this.familyForm.invalid) return;
    this.isSavingFamily = true;

    this.userService
      .updateFamilyName(this.familyForm.value.name)
      .pipe(finalize(() => (this.isSavingFamily = false)))
      .subscribe({
        next: () => this.notificationService.showSuccess('Nome da família atualizado!'),
        error: () => this.notificationService.showError('Erro ao atualizar família.'),
      });
  }

  public gerarNovoCodigo(): void {
    this.userService.regenerateInviteCode().subscribe({
      next: () => this.notificationService.showSuccess('Novo código de convite gerado!'),
      error: () => this.notificationService.showError('Erro ao gerar código.'),
    });
  }

  public async compartilharConvite(): Promise<void> {
    if (!this.family?.inviteCode) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${origin}/auth/register?invite=${this.family.inviteCode}`;
    const text = `Entre na nossa Conta Família (${this.family.name}) no Finanças Nobre! Código: ${this.family.inviteCode}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: 'Convite Finanças da Casa', text, url: link });
        return;
      } catch {
        // fallback para copiar
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(`${text}\n${link}`);
      this.notificationService.showSuccess('Convite copiado! Cole no WhatsApp para sua esposa.');
    }
  }

  public async ativarPush(): Promise<void> {
    this.isConfiguringPush = true;
    try {
      await this.pushService.enablePush();
      this.notificationService.showSuccess('Notificações ativadas neste celular!');
      this.refreshDevices();
    } catch (err: any) {
      this.notificationService.showError(err?.message || 'Não foi possível ativar notificações.');
    } finally {
      this.isConfiguringPush = false;
    }
  }

  public async desativarPush(): Promise<void> {
    this.isConfiguringPush = true;
    try {
      await this.pushService.disablePush();
      this.notificationService.showSuccess('Notificações desativadas neste dispositivo.');
      this.refreshDevices();
    } finally {
      this.isConfiguringPush = false;
    }
  }

  public testarPush(): void {
    this.pushService.sendTest().subscribe({
      next: (res) => {
        if (res.sent > 0) {
          this.notificationService.showSuccess('Notificação enviada para seu dispositivo!');
        } else {
          this.notificationService.showWarning('Assinatura salva, mas VAPID não está ativo no servidor.');
        }
      },
      error: (err) =>
        this.notificationService.showError(
          err?.error?.message || 'Ative as notificações neste celular antes de testar.'
        ),
    });
  }

  public logout(): void {
    this.authService.logout();
  }

  public alterarSenha(): void {
    if (this.passwordForm.invalid) return;
    this.isChangingPassword = true;
    this.authService
      .changePassword(this.passwordForm.value)
      .pipe(finalize(() => (this.isChangingPassword = false)))
      .subscribe({
        next: (res) => {
          this.notificationService.showSuccess(res.message);
          this.passwordForm.reset();
        },
        error: (err) => {
          this.notificationService.showError(getApiErrorMessage(err, 'Erro ao alterar senha.'));
        },
      });
  }
}
