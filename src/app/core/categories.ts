export interface CategoryMeta {
  value: string;
  label: string;
  emoji: string;
  color: string;
  forType: 'INCOME' | 'EXPENSE' | 'BOTH';
}

export const APP_CATEGORIES: CategoryMeta[] = [
  { value: 'Salário', label: 'Salário', emoji: '💼', color: '#10B981', forType: 'INCOME' },
  { value: 'Renda Extra', label: 'Renda Extra', emoji: '✨', color: '#0EA5E9', forType: 'INCOME' },
  { value: 'Moradia', label: 'Moradia', emoji: '🏠', color: '#6366F1', forType: 'EXPENSE' },
  { value: 'Alimentação', label: 'Alimentação', emoji: '🍽️', color: '#F59E0B', forType: 'EXPENSE' },
  { value: 'Mercado', label: 'Mercado', emoji: '🛒', color: '#EA580C', forType: 'EXPENSE' },
  { value: 'Contas e serviços', label: 'Contas e serviços', emoji: '💡', color: '#0EA5E9', forType: 'EXPENSE' },
  { value: 'Transporte', label: 'Transporte', emoji: '🚗', color: '#3B82F6', forType: 'EXPENSE' },
  { value: 'Saúde', label: 'Saúde', emoji: '💊', color: '#EC4899', forType: 'EXPENSE' },
  { value: 'Lazer', label: 'Lazer', emoji: '🎬', color: '#8B5CF6', forType: 'EXPENSE' },
  { value: 'Educação', label: 'Educação', emoji: '📚', color: '#14B8A6', forType: 'EXPENSE' },
  { value: 'Vestuário', label: 'Vestuário', emoji: '👕', color: '#F43F5E', forType: 'EXPENSE' },
  { value: 'Beleza e cuidados pessoais', label: 'Cuidados', emoji: '✨', color: '#D946EF', forType: 'EXPENSE' },
  { value: 'Pets', label: 'Pets', emoji: '🐾', color: '#A855F7', forType: 'EXPENSE' },
  { value: 'Impostos e taxas', label: 'Impostos', emoji: '📄', color: '#64748B', forType: 'EXPENSE' },
  { value: 'Investimentos', label: 'Investimentos', emoji: '📈', color: '#059669', forType: 'BOTH' },
  { value: 'Outros', label: 'Outros', emoji: '🧾', color: '#94A3B8', forType: 'BOTH' },
];

export function getCategoryMeta(categoria: string): CategoryMeta {
  return (
    APP_CATEGORIES.find((c) => c.value === categoria) ?? {
      value: categoria || 'Outros',
      label: categoria || 'Outros',
      emoji: '🧾',
      color: '#94A3B8',
      forType: 'BOTH',
    }
  );
}
