import { MoneyMaskPipe } from './money-mask.pipe';

describe('MoneyMaskPipe', () => {
  const pipe = new MoneyMaskPipe();

  it('should format BRL currency when visible', () => {
    expect(pipe.transform(1234.5, false)).toContain('1.234,50');
  });

  it('should mask value when hidden', () => {
    expect(pipe.transform(1234.5, true)).toBe('R$ •••••');
  });
});
