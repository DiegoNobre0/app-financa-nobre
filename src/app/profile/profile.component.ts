import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService, UserProfile } from '../user.service'; // Importa o serviço
import { finalize } from 'rxjs/operators';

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

  constructor(
    private fb: FormBuilder,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      name: ['', Validators.required],
      email: [{ value: '', disabled: true }], // Email principal não editável
      notificationEmail: ['', Validators.email] // Email secundário opcional
    });

    this.loadUserProfile();
  }

 loadUserProfile(): void {
    this.isLoading = true;
    this.userService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.profileForm.patchValue(user); 
        this.isLoading = false; // Só para o loading quando tiver usuário
      } else {
        // Se o BehaviorSubject ainda não tem valor (ex: F5 na página)
        // Dispara a busca na API. Quando a API retornar, o currentUser$ emitirá de novo.
        this.userService.fetchUserProfile().subscribe({
            // Não precisa fazer nada no 'next', o tap no serviço atualiza o currentUser$
            error: () => this.isLoading = false, // Para o loading em caso de erro na busca
            complete: () => {
                 // Verifica se o loading ainda está ativo para parar
                 // Isso evita parar o loading caso o primeiro subscribe já o tenha feito
                 if (this.isLoading) this.isLoading = false;
            }
        });
      }
    });
  }

  onSubmit(): void {
    if (this.profileForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.successMessage = null;
    this.errorMessage = null;

    const formData = this.profileForm.value;
    const updateData: Partial<UserProfile> = {
      name: formData.name,
      notificationEmail: formData.notificationEmail || null // Envia null se vazio
    };

    this.userService.updateUserProfile(updateData)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: () => {
          this.successMessage = "Perfil atualizado com sucesso!";
        },
        error: (err) => {
          this.errorMessage = "Erro ao atualizar perfil. Tente novamente.";
          console.error(err);
        }
      });
  }
}