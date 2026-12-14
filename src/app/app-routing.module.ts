import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.module').then((m) => m.AuthModule),
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.module').then((m) => m.TabsModule),
    canActivate: [authGuard],
  },
  { path: 'home', redirectTo: '/tabs/home', pathMatch: 'full' },
  { path: 'tarefas', redirectTo: '/tabs/tarefas', pathMatch: 'full' },
  { path: 'profile', redirectTo: '/tabs/familia', pathMatch: 'full' },
  { path: '', redirectTo: '/tabs/home', pathMatch: 'full' },
  { path: '**', redirectTo: '/tabs/home' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
