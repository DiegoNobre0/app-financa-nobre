export function parseMoneyInput(raw: unknown): number {
  const text = String(raw ?? '').trim();
  if (!text) return 0;
  const cleaned = text.replace(/\s+/g, '').replace(/[R$]/g, '');
  if (cleaned.includes(',') && cleaned.includes('.')) {
    return Number(cleaned.replace(/\./g, '').replace(',', '.'));
  }
  return Number(cleaned.replace(',', '.'));
}

export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toUtcCalendarDateString(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  const httpErr = err as { status?: number; error?: { message?: string } } | null | undefined;
  if (httpErr?.status === 0) {
    return 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
  }
  return httpErr?.error?.message || fallback;
}
