import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { getApiErrorMessage } from '../../core/format-utils';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  errorMessage: string | null = null;
  isLoading = false;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      identifier: ['', [Validators.required]],
      password: ['', [Validators.required]],
      rememberMe: [true],
    });
  }

  public onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMessage = null;
    this.isLoading = true;
    const { identifier, password, rememberMe } = this.loginForm.value;

    this.authService
      .login(identifier, password, Boolean(rememberMe))
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (success) => {
          if (success) {
            void this.router.navigate(['/tabs/home']);
          } else {
            this.errorMessage = 'Usuário/e-mail ou senha inválidos.';
          }
        },
        error: (err) => {
          this.errorMessage = getApiErrorMessage(err, 'Erro ao tentar conectar.');
        },
      });
  }
}
