import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth/auth.service'; // 1. Importe o AuthService
import { MatSidenav } from '@angular/material/sidenav'; // 2. Importe o MatSidenav

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'app-financa-nobre';

  // 3. Permite que o HTML controle o <mat-sidenav #sidenav>
  @ViewChild('sidenav') sidenav!: MatSidenav;

  // 4. Injete o AuthService (como public) e o Router
  constructor(
    public authService: AuthService, 
    private router: Router
  ) {}

  // 5. Crie o método logout()
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
    if (this.sidenav) {
      this.sidenav.close(); // Fecha o menu ao sair
    }
  }
}