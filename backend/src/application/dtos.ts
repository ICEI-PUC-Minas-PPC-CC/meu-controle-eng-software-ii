export interface CategoriaDTO {
  id: string;
  nome: string;
}

export interface RegistrarDespesaInput {
  valor: string;
  categoriaId: string;
  data?: string;
  descricao?: string;
}

export interface DespesaDTO {
  id: string;
  valor: string;
  data: string;
  descricao: string | null;
  categoria: CategoriaDTO;
}

export interface DashboardDTO {
  periodo: {
    inicio: string;
    fimExclusivo: string;
  };
  total: string;
  recentes: DespesaDTO[];
}
