import { Component } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { ContaActionsService } from '../shared/conta-actions.service';
import { UserService } from '../user.service';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
})
export class TabsComponent {
  constructor(
    public userService: UserService,
    private authService: AuthService,
    private contaActions: ContaActionsService
  ) {}

  public openQuickAdd(): void {
    void this.contaActions.openQuickAdd('EXPENSE');
  }

  public logout(): void {
    this.authService.logout();
  }
}
