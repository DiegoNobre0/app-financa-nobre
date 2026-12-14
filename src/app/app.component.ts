import { Component, OnInit } from '@angular/core';
import { AuthService } from './auth/auth.service';
import { registerAppIcons } from './core/icons';
import { PushNotificationService } from './core/push-notification.service';
import { PwaService } from './core/pwa.service';
import { UserService } from './user.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  constructor(
    private authService: AuthService,
    private userService: UserService,
    _pwaService: PwaService,
    _pushService: PushNotificationService
  ) {
    registerAppIcons();
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.userService.fetchUserProfile().subscribe();
      this.authService.refreshSessionIfNeeded();
    }
  }
}
