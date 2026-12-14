import { AlertsStateService } from './alerts-state.service';
import { Conta } from './models';

describe('AlertsStateService', () => {
  it('should flag unpaid expenses due within 3 days', () => {
    const svc = new AlertsStateService();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const farFuture = new Date();
    farFuture.setDate(farFuture.getDate() + 20);

    const contas: Conta[] = [
      {
        id: '1',
        descricao: 'Luz',
        dataRegistro: tomorrow,
        pagamento: false,
        valor: 150,
        categoria: 'Contas e serviços',
        tipoCadastro: 'EXPENSE',
        isParcelado: false,
        responsavelScope: 'CASA',
        userId: 'u1',
        familyId: 'f1',
      },
      {
        id: '2',
        descricao: 'Futura',
        dataRegistro: farFuture,
        pagamento: false,
        valor: 200,
        categoria: 'Outros',
        tipoCadastro: 'EXPENSE',
        isParcelado: false,
        responsavelScope: 'CASA',
        userId: 'u1',
        familyId: 'f1',
      },
    ];

    svc.updateFromContas(contas);
    expect(svc.snapshot.contas.length).toBe(1);
    expect(svc.snapshot.contas[0].descricao).toBe('Luz');
  });
});
