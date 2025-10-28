import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {

  registerForm!: FormGroup;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

 onSubmit(): void {
    if (this.registerForm.invalid) {
      return;
    }
    this.errorMessage = null;
    const { name, email, password } = this.registerForm.value;

    // 6. Mude de 'await' para 'subscribe'
    this.authService.register(name, email, password).subscribe(success => {
      if (success) {
        alert('Cadastro realizado com sucesso! Faça o login.');
        this.router.navigate(['/auth/login']);
      } else {
        this.errorMessage = 'Erro ao tentar cadastrar. Tente outro e-mail.';
      }
    }, error => {
      this.errorMessage = 'Erro de conexão com o servidor.';
      console.error(error);
    });
  }
}