import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'moneyMask',
})
export class MoneyMaskPipe implements PipeTransform {
  private readonly formatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  transform(value: number | null | undefined, hidden: boolean | null = false): string {
    if (hidden) {
      return 'R$ •••••';
    }
    return this.formatter.format(Number(value ?? 0));
  }
}
