import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';
import { SharedModule } from '../shared/shared.module';
import { LancamentosComponent } from './lancamentos.component';

describe('LancamentosComponent', () => {
  let component: LancamentosComponent;
  let fixture: ComponentFixture<LancamentosComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LancamentosComponent],
      imports: [HttpClientTestingModule, RouterTestingModule, IonicModule.forRoot(), SharedModule],
    });
    fixture = TestBed.createComponent(LancamentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('filters by status, origin, member scope and search term', () => {
    const now = new Date();
    const sameMonthIso = new Date(Date.UTC(now.getFullYear(), now.getMonth(), 10, 12, 0, 0)).toISOString();

    component.contas = [
      {
        id: '1',
        descricao: 'Salário Diego',
        dataRegistro: sameMonthIso,
        pagamento: true,
        valor: 5000,
        categoria: 'Salário',
        tipoCadastro: 'INCOME',
        isParcelado: false,
        recorrenciaId: 'rec1',
        responsavelScope: 'INDIVIDUAL',
        responsavelUserId: 'u1',
        userId: 'u1',
        familyId: 'f1',
      },
      {
        id: '2',
        descricao: 'Luz da Casa',
        dataRegistro: sameMonthIso,
        pagamento: false,
        valor: 240,
        categoria: 'Contas e serviços',
        tipoCadastro: 'EXPENSE',
        isParcelado: false,
        responsavelScope: 'CASA',
        userId: 'u1',
        familyId: 'f1',
      },
    ];

    component.applyFilters();
    expect(component.filtradas.length).toBe(2);
    expect(component.totalEntradas).toBe(5000);
    expect(component.totalSaidas).toBe(240);

    component.setStatus('PENDENTE');
    expect(component.filtradas.length).toBe(1);
    expect(component.filtradas[0].id).toBe('2');

    component.setStatus('ALL');
    component.setOrigin('FIXA');
    expect(component.filtradas.length).toBe(1);
    expect(component.filtradas[0].id).toBe('1');

    component.setOrigin('ALL');
    component.onSearch('luz');
    expect(component.filtradas.length).toBe(1);
    expect(component.filtradas[0].id).toBe('2');

    component.onSearch('');
    component.setOrigin('PARCELADA');
    component.setTipo('EXPENSE');
    expect(component.isShowingAllFilters).toBeFalse();
    component.resetAllFilters();
    expect(component.isShowingAllFilters).toBeTrue();
    expect(component.filtradas.length).toBe(2);
  });
});
