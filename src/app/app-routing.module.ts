import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { authGuard } from './auth/auth.guard'; // 1. Importe o guarda
import { ProfileComponent } from './profile/profile.component';

const routes: Routes = [
  {
    path: 'home',
    component: HomeComponent,
    canActivate: [authGuard] // 2. Adicione o guarda aqui
  },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule)
  },
  { 
    path: 'profile', 
    component: ProfileComponent,
    canActivate: [authGuard] // Protege a rota
  },
  { 
    path: 'tarefas', 
    loadChildren: () => import('./tarefas/tarefas.module').then(m => m.TarefasModule),
    canActivate: [authGuard] // Protege a rota
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  } 
  
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }