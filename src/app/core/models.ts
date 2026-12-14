export interface FamilyMember {
  id: string;
  name: string;
  displayName?: string | null;
  email?: string;
  avatarColor: string;
  familyRole: 'OWNER' | 'MEMBER' | string;
  notifyPartnerActivity?: boolean;
}

export interface FamilyInfo {
  id: string;
  name: string;
  inviteCode: string;
  members: FamilyMember[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  displayName?: string | null;
  avatarColor: string;
  familyRole: string;
  notifyPartnerActivity: boolean;
  familyId: string;
  family?: FamilyInfo | null;
}

export interface Conta {
  id: string;
  descricao: string;
  dataRegistro: string | Date;
  pagamento: boolean;
  valor: number;
  categoria: string;
  tipoCadastro: 'INCOME' | 'EXPENSE';
  isParcelado: boolean;
  parcelaAtual?: number | null;
  parcelasTotal?: number | null;
  idCompra?: string | null;
  recorrenciaId?: string | null;
  competenciaMes?: string | null;
  responsavelScope: 'CASA' | 'INDIVIDUAL' | string;
  responsavelUserId?: string | null;
  responsavelUser?: FamilyMember | null;
  userId: string;
  user?: FamilyMember | null;
  familyId: string;
}

export interface Recorrencia {
  id: string;
  descricao: string;
  valor: number;
  categoria: string;
  tipoCadastro: 'INCOME' | 'EXPENSE';
  diaVencimento: number;
  responsavelScope: 'CASA' | 'INDIVIDUAL' | string;
  responsavelUserId?: string | null;
  responsavelUser?: FamilyMember | null;
  ativa: boolean;
  dataInicio: string | Date;
  dataFim?: string | Date | null;
}

export interface OrcamentoResumo {
  id: string;
  categoria: string;
  valorLimite: number;
  mesReferencia: string;
  alertaPercentual: number;
  gastoTotal: number;
  gastoPago: number;
  gastoPendente: number;
  percentual: number;
  status: 'OK' | 'WARNING' | 'EXCEEDED';
}

export interface Tarefa {
  id: string;
  descricao: string;
  dataVencimento?: string | Date | null;
  concluida: boolean;
  assignedToUserId?: string | null;
  assignedTo?: FamilyMember | null;
  userId: string;
  user?: FamilyMember | null;
}

export interface PushDevice {
  id: string;
  endpoint: string;
  deviceLabel?: string | null;
  createdAt: string;
  updatedAt: string;
}
