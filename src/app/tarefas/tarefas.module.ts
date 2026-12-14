import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TarefasRoutingModule } from './tarefas-routing.module';
import { TarefasPageComponent } from './tarefas-page/tarefas-page.component';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  declarations: [TarefasPageComponent],
  imports: [CommonModule, ReactiveFormsModule, IonicModule, TarefasRoutingModule, SharedModule],
})
export class TarefasModule {}
