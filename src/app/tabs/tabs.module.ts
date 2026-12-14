import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { NgChartsModule } from 'ng2-charts';
import { TabsComponent } from './tabs.component';
import { HomeComponent } from '../home/home.component';
import { LancamentosComponent } from '../lancamentos/lancamentos.component';
import { PlanejamentoComponent } from '../planejamento/planejamento.component';
import { FamiliaComponent } from '../familia/familia.component';
import { SharedModule } from '../shared/shared.module';

const routes: Routes = [
  {
    path: '',
    component: TabsComponent,
    children: [
      { path: 'home', component: HomeComponent },
      { path: 'lancamentos', component: LancamentosComponent },
      { path: 'planejamento', component: PlanejamentoComponent },
      {
        path: 'tarefas',
        loadChildren: () => import('../tarefas/tarefas.module').then((m) => m.TarefasModule),
      },
      { path: 'familia', component: FamiliaComponent },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
];

@NgModule({
  declarations: [
    TabsComponent,
    HomeComponent,
    LancamentosComponent,
    PlanejamentoComponent,
    FamiliaComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    NgChartsModule,
    SharedModule,
    RouterModule.forChild(routes),
  ],
})
export class TabsModule {}
