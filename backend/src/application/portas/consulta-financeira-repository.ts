import type { Periodo } from '../../domain/periodo.js';

export interface DespesaRecenteRegistro {
  id: string;
  valorCentavos: bigint;
  data: string;
  descricao: string | null;
  categoria: {
    id: string;
    nome: string;
  };
}

export interface DashboardRegistro {
  totalCentavos: bigint;
  recentes: DespesaRecenteRegistro[];
}

export interface ConsultaFinanceiraRepository {
  obterDashboard(usuarioId: string, periodo: Periodo, limite: number): Promise<DashboardRegistro>;
}
