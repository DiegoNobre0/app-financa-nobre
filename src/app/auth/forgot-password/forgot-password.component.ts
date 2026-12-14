import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { getApiErrorMessage } from '../../core/format-utils';
import { NotificationService } from '../../shared/notification.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent implements OnInit {
  emailForm!: FormGroup;
  resetForm!: FormGroup;
  step: 'REQUEST' | 'RESET' = 'REQUEST';
  isLoading = false;
  infoMessage: string | null = null;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
    this.resetForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(6)]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  public enviarCodigo(): void {
    if (this.emailForm.invalid) return;
    this.errorMessage = null;
    this.infoMessage = null;
    this.isLoading = true;

    this.authService
      .forgotPassword(this.emailForm.value.email)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res) => {
          this.infoMessage = res.message;
          this.step = 'RESET';
        },
        error: (err) => {
          this.errorMessage = getApiErrorMessage(err, 'Erro ao enviar e-mail de recuperação.');
        },
      });
  }

  public redefinirSenha(): void {
    if (this.resetForm.invalid || this.emailForm.invalid) return;
    this.errorMessage = null;
    this.isLoading = true;

    this.authService
      .resetPassword({
        email: this.emailForm.value.email,
        code: this.resetForm.value.code,
        newPassword: this.resetForm.value.newPassword,
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res) => {
          this.notificationService.showSuccess(res.message);
          void this.router.navigate(['/auth/login']);
        },
        error: (err) => {
          this.errorMessage = getApiErrorMessage(err, 'Código inválido ou expirado.');
        },
      });
  }
}
