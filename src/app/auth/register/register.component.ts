import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { getApiErrorMessage } from '../../core/format-utils';
import { AuthService } from '../auth.service';
import { NotificationService } from '../../shared/notification.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  mode: 'CREATE_FAMILY' | 'JOIN_FAMILY' = 'CREATE_FAMILY';
  errorMessage: string | null = null;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const inviteFromUrl = this.route.snapshot.queryParamMap.get('invite') || '';
    if (inviteFromUrl) {
      this.mode = 'JOIN_FAMILY';
    }

    this.registerForm = this.fb.group({
      displayName: ['', [Validators.required]],
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      familyName: ['Família Nobre'],
      inviteCode: [inviteFromUrl],
    });
  }

  public onModeChange(value: unknown): void {
    this.mode = value === 'JOIN_FAMILY' ? 'JOIN_FAMILY' : 'CREATE_FAMILY';
    this.errorMessage = null;
  }

  public onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const v = this.registerForm.value;
    if (this.mode === 'JOIN_FAMILY' && !String(v.inviteCode || '').trim()) {
      this.errorMessage = 'Informe o código de convite da família.';
      return;
    }

    this.errorMessage = null;
    this.isLoading = true;

    this.authService
      .register({
        name: v.name,
        displayName: v.displayName,
        email: v.email,
        password: v.password,
        ...(this.mode === 'JOIN_FAMILY'
          ? { inviteCode: String(v.inviteCode).trim().toUpperCase() }
          : { familyName: v.familyName || `Família ${v.displayName}` }),
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          this.notificationService.showSuccess('Cadastro concluído! Faça login para entrar.');
          void this.router.navigate(['/auth/login']);
        },
        error: (err) => {
          this.errorMessage = getApiErrorMessage(
            err,
            'Não foi possível concluir o cadastro. Verifique os dados.'
          );
        },
      });
  }
}
