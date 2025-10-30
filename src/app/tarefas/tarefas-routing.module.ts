import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TarefasPageComponent } from './tarefas-page/tarefas-page.component';

const routes: Routes = [{ 
    path: '', 
    component: TarefasPageComponent // Aponta para o componente correto
  }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TarefasRoutingModule { }
