import type { Pool } from 'pg';
import type {
  CategoriaRegistro,
  CategoriaRepository,
} from '../../application/portas/categoria-repository.js';

interface CategoriaLinha {
  id: string;
  usuario_id: string;
  nome: string;
}

function mapear(linha: CategoriaLinha): CategoriaRegistro {
  return { id: linha.id, usuarioId: linha.usuario_id, nome: linha.nome };
}

export class CategoriaRepositoryPg implements CategoriaRepository {
  constructor(private readonly pool: Pool) {}

  async listarDoUsuario(usuarioId: string): Promise<CategoriaRegistro[]> {
    const resultado = await this.pool.query<CategoriaLinha>(
      `SELECT id, usuario_id, nome
       FROM categorias
       WHERE usuario_id = $1
       ORDER BY nome ASC`,
      [usuarioId],
    );
    return resultado.rows.map(mapear);
  }

  async buscarDoUsuario(id: string, usuarioId: string): Promise<CategoriaRegistro | null> {
    const resultado = await this.pool.query<CategoriaLinha>(
      `SELECT id, usuario_id, nome
       FROM categorias
       WHERE id = $1 AND usuario_id = $2`,
      [id, usuarioId],
    );
    return resultado.rows[0] ? mapear(resultado.rows[0]) : null;
  }
}
