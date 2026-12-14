import {
  getApiErrorMessage,
  parseMoneyInput,
  toLocalDateString,
  toUtcCalendarDateString,
} from './format-utils';

describe('format-utils', () => {
  it('parses Brazilian and US numeric money formats', () => {
    expect(parseMoneyInput('R$ 1.250,90')).toBe(1250.9);
    expect(parseMoneyInput('350,5')).toBe(350.5);
    expect(parseMoneyInput('99.90')).toBe(99.9);
    expect(parseMoneyInput('')).toBe(0);
  });

  it('extracts UTC calendar date string without timezone shift', () => {
    expect(toUtcCalendarDateString('2025-02-28T12:00:00.000Z')).toBe('2025-02-28');
  });

  it('formats local date string cleanly', () => {
    const d = new Date(2025, 0, 5, 22, 30, 0);
    expect(toLocalDateString(d)).toBe('2025-01-05');
  });

  it('distinguishes offline server status 0 from API errors', () => {
    expect(getApiErrorMessage({ status: 0 }, 'Fallback')).toContain('conectar ao servidor');
    expect(getApiErrorMessage({ status: 409, error: { message: 'Email em uso' } }, 'Fallback')).toBe(
      'Email em uso'
    );
  });
});
