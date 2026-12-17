export interface Categoria {
  id: string;
  nome: string;
}

export interface Despesa {
  id: string;
  valor: string;
  data: string;
  descricao: string | null;
  categoria: Categoria;
}

export interface Periodo {
  inicio: string;
  fimExclusivo: string;
}

export interface Dashboard {
  periodo: Periodo;
  total: string;
  recentes: Despesa[];
}

export interface RegistrarDespesaInput {
  valor: string;
  categoriaId: string;
  data?: string;
  descricao?: string;
}
