// src/app/profile/profile.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService, UserProfile } from '../user.service';
import { finalize } from 'rxjs/operators';
import { MatChipInputEvent } from '@angular/material/chips'; 
import { COMMA, ENTER } from '@angular/cdk/keycodes'; 
import { NotificationService } from '../shared/notification.service'; // Importar NotificationService

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {

  profileForm!: FormGroup;
  isLoading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  currentUser: UserProfile | null = null;

  readonly separatorKeysCodes = [ENTER, COMMA] as const;
  notificationEmailsArray: string[] = []; 

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      name: ['', Validators.required],
      email: [{ value: '', disabled: true }],
    });

    this.loadUserProfile();
  }

  // --- FUNÇÃO loadUserProfile CORRIGIDA ---
  loadUserProfile(): void {
    this.isLoading = true;
    this.errorMessage = null; // Limpa erros antigos

    // 1. Inscreve-se no Observable PÚBLICO
    this.userService.currentUser$.subscribe(user => {
      debugger
      if (user) {
        // Se o usuário já está no cache, preenche os dados
        this.currentUser = user;
        this.profileForm.patchValue({
            name: user.name,
            email: user.email
        });
        this.notificationEmailsArray = user.notificationEmails ? [...user.notificationEmails] : [];
        this.isLoading = false;
      } else {
        // Se o cache está vazio (ex: F5 na página),
        // dispara a busca. O 'subscribe' acima será
        // notificado quando a busca terminar.
        this.userService.fetchUserProfile().subscribe({
          // Não precisamos de 'next' aqui, o 'tap' no serviço cuida disso
          error: (err) => {
            console.error("Erro no fetchUserProfile:", err);
            this.errorMessage = "Erro ao carregar dados do perfil.";
            this.isLoading = false;
          },
          complete: () => {
             // O 'tap' no serviço já deve ter atualizado 'user'
             // e parado o loading, mas como fallback:
             if (this.isLoading) this.isLoading = false;
          }
        });
      }
    });
  }
  // --- FIM DA CORREÇÃO ---

  // Funções para adicionar e remover emails (Chips)
  addEmail(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value && /\S+@\S+\.\S+/.test(value)) {
      if (!this.notificationEmailsArray.find(email => email.toLowerCase() === value.toLowerCase())) {
         this.notificationEmailsArray.push(value);
      }
    }
    event.chipInput!.clear();
  }

  removeEmail(email: string): void {
    const index = this.notificationEmailsArray.indexOf(email);
    if (index >= 0) {
      this.notificationEmailsArray.splice(index, 1);
    }
  }

  // onSubmit (sem mudança na lógica, apenas no envio)
  onSubmit(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    this.successMessage = null; // Limpa msg de sucesso antiga
    this.errorMessage = null;

    const formData = this.profileForm.value;

    const updateData: Partial<UserProfile> = {
      name: formData.name,
      notificationEmails: this.notificationEmailsArray
    };

    this.userService.updateUserProfile(updateData)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (updatedUser) => {
          this.notificationService.showSuccess("Perfil atualizado com sucesso!");
          this.notificationEmailsArray = updatedUser.notificationEmails ? [...updatedUser.notificationEmails] : [];
        },
        error: (err) => {
          this.notificationService.showError("Erro ao atualizar perfil.");
          this.errorMessage = "Erro ao atualizar perfil. Tente novamente.";
        }
      });
  }
}