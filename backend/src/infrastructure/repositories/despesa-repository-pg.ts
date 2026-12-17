import type { Pool } from 'pg';
import type { DespesaRepository } from '../../application/portas/despesa-repository.js';
import { DataCivil } from '../../domain/data-civil.js';
import { Despesa } from '../../domain/despesa.js';
import { Dinheiro } from '../../domain/dinheiro.js';

interface DespesaLinha {
  id: string;
  usuario_id: string;
  categoria_id: string;
  valor_centavos: string;
  data: string;
  descricao: string | null;
}

export class DespesaRepositoryPg implements DespesaRepository {
  constructor(private readonly pool: Pool) {}

  async salvar(despesa: Despesa): Promise<void> {
    await this.pool.query(
      `INSERT INTO despesas
        (id, usuario_id, categoria_id, valor_centavos, data, descricao)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        despesa.id,
        despesa.usuarioId,
        despesa.categoriaId,
        despesa.valor.centavos.toString(),
        despesa.data.paraString(),
        despesa.descricao,
      ],
    );
  }

  async buscarDoUsuario(id: string, usuarioId: string): Promise<Despesa | null> {
    const resultado = await this.pool.query<DespesaLinha>(
      `SELECT id, usuario_id, categoria_id, valor_centavos, data::text, descricao
       FROM despesas
       WHERE id = $1 AND usuario_id = $2`,
      [id, usuarioId],
    );
    const linha = resultado.rows[0];
    if (!linha) {
      return null;
    }
    return Despesa.criar(
      {
        id: linha.id,
        usuarioId: linha.usuario_id,
        categoriaId: linha.categoria_id,
        valor: Dinheiro.deCentavos(BigInt(linha.valor_centavos)),
        data: linha.data,
        ...(linha.descricao === null ? {} : { descricao: linha.descricao }),
      },
      DataCivil.criar(linha.data),
    );
  }
}
