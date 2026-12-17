import type { Pool } from 'pg';
import type {
  ConsultaFinanceiraRepository,
  DashboardRegistro,
} from '../../application/portas/consulta-financeira-repository.js';
import type { Periodo } from '../../domain/periodo.js';

interface DashboardLinha {
  id: string;
  valor_centavos: string;
  data: string;
  descricao: string | null;
  categoria_id: string;
  categoria_nome: string;
  total_centavos: string;
}

export class ConsultaFinanceiraRepositoryPg implements ConsultaFinanceiraRepository {
  constructor(private readonly pool: Pool) {}

  async obterDashboard(
    usuarioId: string,
    periodo: Periodo,
    limite: number,
  ): Promise<DashboardRegistro> {
    const resultado = await this.pool.query<DashboardLinha>(
      `SELECT
         d.id,
         d.valor_centavos::text,
         d.data::text,
         d.descricao,
         c.id AS categoria_id,
         c.nome AS categoria_nome,
         SUM(d.valor_centavos) OVER ()::text AS total_centavos
       FROM despesas d
       INNER JOIN categorias c
         ON c.id = d.categoria_id AND c.usuario_id = d.usuario_id
       WHERE d.usuario_id = $1
         AND d.data >= $2::date
         AND d.data < $3::date
       ORDER BY d.data DESC, d.id DESC
       LIMIT $4`,
      [usuarioId, periodo.inicio.paraString(), periodo.fimExclusivo.paraString(), limite],
    );
    const totalCentavos = BigInt(resultado.rows[0]?.total_centavos ?? '0');
    return {
      totalCentavos,
      recentes: resultado.rows.map((linha) => ({
        id: linha.id,
        valorCentavos: BigInt(linha.valor_centavos),
        data: linha.data,
        descricao: linha.descricao,
        categoria: { id: linha.categoria_id, nome: linha.categoria_nome },
      })),
    };
  }
}
