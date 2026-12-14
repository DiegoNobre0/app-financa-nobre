import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ServiceWorkerModule } from '@angular/service-worker';
import { IonicModule } from '@ionic/angular';
import { SharedModule } from '../../shared/shared.module';
import { TarefasPageComponent } from './tarefas-page.component';

describe('TarefasPageComponent', () => {
  let component: TarefasPageComponent;
  let fixture: ComponentFixture<TarefasPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TarefasPageComponent],
      imports: [
        HttpClientTestingModule,
        ReactiveFormsModule,
        IonicModule.forRoot(),
        ServiceWorkerModule.register('ngsw-worker.js', { enabled: false }),
        SharedModule,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TarefasPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
