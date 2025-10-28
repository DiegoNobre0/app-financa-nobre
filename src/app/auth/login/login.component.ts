import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service'; // Nosso serviço

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  // O '!' (non-null assertion) diz ao TypeScript que vamos inicializar isso no ngOnInit
  loginForm!: FormGroup;
  errorMessage: string | null = null; // Para guardar mensagens de erro

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // Inicializa o formulário
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  // Método chamado pelo (ngSubmit) do formulário
 onSubmit(): void { 
    if (this.loginForm.invalid) {
      return;
    }
    this.errorMessage = null; 
    const { email, password } = this.loginForm.value;

    // 5. Mude de 'await' para 'subscribe'
    this.authService.login(email, password).subscribe(success => {
      if (success) {
        this.router.navigate(['/home']);
      } else {
        this.errorMessage = 'E-mail ou senha inválidos.';
      }
    }, error => {
      // (O catchError no serviço já trata, mas é bom ter)
      this.errorMessage = 'Erro ao tentar conectar.';
      console.error(error);
    });
  }
}