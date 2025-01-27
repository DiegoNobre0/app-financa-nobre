import { Component, ViewChild } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  @ViewChild('drawer') drawer!: MatSidenav; // Referência ao MatSidenav

  toggleSidenav() {
    console.log('Toggle chamado'); // Debug para verificar se está funcionando
    this.drawer.toggle();
  }
}
