import { Component, ViewChild,OnInit } from '@angular/core';
import { Router,NavigationEnd } from '@angular/router';
import { AuthService } from './auth/auth.service'; // 1. Importe o AuthService
import { MatSidenav } from '@angular/material/sidenav'; // 2. Importe o MatSidenav
import { Location } from '@angular/common'; // 3. Importe Location
import { filter } from 'rxjs/operators'; // 4. Importe filter
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit{
  title = 'app-financa-nobre';
showBackButton: boolean = false;
  // 3. Permite que o HTML controle o <mat-sidenav #sidenav>
  @ViewChild('sidenav') sidenav!: MatSidenav;

  // 4. Injete o AuthService (como public) e o Router
constructor(
    public authService: AuthService, 
    private router: Router, // 7. Injete Router
    private location: Location // 8. Injete Location
  ) {}

  ngOnInit(): void {
    // Escuta as mudanças de rota
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd) // Filtra apenas eventos de fim de navegação
    ).subscribe((event: NavigationEnd) => {
      // Mostra o botão Voltar se a URL NÃO for /home (ou a raiz, que redireciona para home)
      this.showBackButton = event.urlAfterRedirects !== '/home' && event.urlAfterRedirects !== '/'; 
      // Opcional: Esconder também no login/register
      // this.showBackButton = !['/home', '/', '/auth/login', '/auth/register'].includes(event.urlAfterRedirects);
    });
  }
  // 5. Crie o método logout()
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
    if (this.sidenav) {
      this.sidenav.close(); // Fecha o menu ao sair
    }
  }
  goBack(): void {
    this.location.back();
  }
}