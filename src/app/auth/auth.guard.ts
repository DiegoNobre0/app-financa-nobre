import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  
  const authService = inject(AuthService);
  const router = inject(Router);

  // Se o usuário ESTIVER logado, permita o acesso
  if (authService.isLoggedIn()) {
    return true;
  }

  // Se NÃO estiver logado, redireciona para o login
  router.navigate(['/auth/login']);
  return false;
};