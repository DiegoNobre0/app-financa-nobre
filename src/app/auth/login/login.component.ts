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
isLoading: boolean = false; // <<< ADICIONE ESTA LINHA
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // Inicializa o formulário
    this.loginForm = this.fb.group({
      name: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  // Método chamado pelo (ngSubmit) do formulário
onSubmit(): void { 
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched(); // Mostra erros se houver
      return;
    }
    this.errorMessage = null; 
    // 2. PEGA 'name' (em vez de 'email') do formulário
    const { name, password } = this.loginForm.value;

    // 3. PASSA 'name' para o serviço
    this.authService.login(name, password).subscribe(success => {
      if (success) {
        this.router.navigate(['/home']);
      } else {
        // 4. MENSAGEM de erro genérica
        this.errorMessage = 'Nome de usuário ou senha inválidos.';
      }
    }, error => {
      this.errorMessage = 'Erro ao tentar conectar.';
      console.error(error);
    });
  }
}