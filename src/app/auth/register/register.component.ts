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
isLoading: boolean = false;
 constructor(
   private fb: FormBuilder,
   private authService: AuthService,
   private router: Router
 ) { }

 ngOnInit(): void {
   this.registerForm = this.fb.group({
     // 1. AJUSTE: Renomeado para refletir o uso como "Login/Nome da Família"
     name: ['', [Validators.required]], // Mapeia para 'name' no backend
     // Email principal (para login)
     email: ['', [Validators.required, Validators.email]], 
     // 2. ADICIONADO: Email secundário (opcional, só para notificações)
     email2: ['', [Validators.email]], // Mapeia para 'initialNotificationEmail'
     // Senha
     password: ['', [Validators.required, Validators.minLength(6)]] 
   });
 }

 onSubmit(): void {
   if (this.registerForm.invalid) {
     // Marca campos como tocados para exibir erros de validação se necessário
     this.registerForm.markAllAsTouched();
     return;
   }

   this.errorMessage = null;
   // 3. Pega o valor do novo campo email2
   const { name, email, password, email2 } = this.registerForm.value;

   // 4. Passa o email2 para o serviço
   this.authService.register(name, email, password, email2 || null).subscribe(success => {
     if (success) {
       alert('Cadastro realizado com sucesso! Faça o login com seu Login.');
       this.router.navigate(['/auth/login']);
     } else {
       // Tenta pegar uma mensagem de erro mais específica (se o backend enviar)
       this.errorMessage = 'Erro ao tentar cadastrar. Verifique os dados (o Login Principal ou Email pode já estar em uso).';
     }
   }, error => {
     // Fallback para erros de conexão
     this.errorMessage = 'Erro de conexão com o servidor.';
     console.error(error);
   });
 }
}