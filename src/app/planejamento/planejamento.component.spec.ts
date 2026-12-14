import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';
import { SharedModule } from '../shared/shared.module';
import { PlanejamentoComponent } from './planejamento.component';

describe('PlanejamentoComponent', () => {
  let component: PlanejamentoComponent;
  let fixture: ComponentFixture<PlanejamentoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PlanejamentoComponent],
      imports: [
        HttpClientTestingModule,
        ReactiveFormsModule,
        RouterTestingModule,
        IonicModule.forRoot(),
        SharedModule,
      ],
    });
    fixture = TestBed.createComponent(PlanejamentoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('switches recurrence categories dynamically when tipoCadastro changes to INCOME', () => {
    expect(component.categoriasRecorrencia.some((c) => c.value === 'Salário')).toBeFalse();

    component.recForm.patchValue({ tipoCadastro: 'INCOME' });
    component.onRecTipoChange();

    expect(component.recForm.get('categoria')?.value).toBe('Salário');
    expect(component.categoriasRecorrencia.some((c) => c.value === 'Salário')).toBeTrue();
  });
});
