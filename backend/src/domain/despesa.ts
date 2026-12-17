import { DataCivil } from './data-civil.js';
import type { Dinheiro } from './dinheiro.js';
import { ErroDominio } from './erro-dominio.js';

export interface CriarDespesa {
  id: string;
  usuarioId: string;
  categoriaId: string;
  valor: Dinheiro;
  data?: string;
  descricao?: string;
}

export class Despesa {
  private constructor(
    public readonly id: string,
    public readonly usuarioId: string,
    public readonly categoriaId: string,
    public readonly valor: Dinheiro,
    public readonly data: DataCivil,
    public readonly descricao: string | null,
  ) {}

  static criar(input: CriarDespesa, hoje: DataCivil): Despesa {
    const data = input.data === undefined ? hoje : DataCivil.criar(input.data);
    if (data.posteriorA(hoje)) {
      throw new ErroDominio('DATA_FUTURA', 'A data da despesa não pode estar no futuro.');
    }

    const descricao = input.descricao?.trim() || null;
    if (descricao !== null && descricao.length > 255) {
      throw new ErroDominio('DESCRICAO_LONGA', 'A descrição deve ter no máximo 255 caracteres.');
    }

    return new Despesa(
      input.id,
      input.usuarioId,
      input.categoriaId,
      input.valor,
      data,
      descricao,
    );
  }
}
