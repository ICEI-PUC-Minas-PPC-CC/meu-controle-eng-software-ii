import type { Despesa } from '../../domain/despesa.js';

export interface DespesaRepository {
  salvar(despesa: Despesa): Promise<void>;
  buscarDoUsuario(id: string, usuarioId: string): Promise<Despesa | null>;
}
