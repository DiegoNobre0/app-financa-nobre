// src/app/tarefas/tarefas.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms'; 

import { TarefasRoutingModule } from './tarefas-routing.module';
import { TarefasPageComponent } from './tarefas-page/tarefas-page.component'; // O nome está correto no import

// --- Módulos Material ---
import { MatListModule } from '@angular/material/list';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
// ---------------------------------

@NgModule({
  declarations: [
    TarefasPageComponent // --- CORRIGIDO (removido o "onent" extra) ---
  ],
  imports: [
    CommonModule,
    TarefasRoutingModule,
    ReactiveFormsModule, 
    
    // Módulos Material
    MatListModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDatepickerModule
  ]
})
export class TarefasModule { }