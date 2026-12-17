import type { Server } from 'node:http';
import type { Pool } from 'pg';
import { CategoriaService } from '../application/categoria-service.js';
import { ConsultaFinanceiraService } from '../application/consulta-financeira-service.js';
import { DespesaService } from '../application/despesa-service.js';
import { criarPool } from '../infrastructure/database/pool.js';
import { migrar } from '../infrastructure/database/migrar.js';
import { CategoriaRepositoryPg } from '../infrastructure/repositories/categoria-repository-pg.js';
import { ConsultaFinanceiraRepositoryPg } from '../infrastructure/repositories/consulta-financeira-repository-pg.js';
import { DespesaRepositoryPg } from '../infrastructure/repositories/despesa-repository-pg.js';
import { RelogioSistema } from '../infrastructure/relogio-sistema.js';
import { criarApp } from '../presentation/http/app.js';

const USUARIO_DEMO = '11111111-1111-4111-8111-111111111111';

export interface AplicacaoComposta {
  app: ReturnType<typeof criarApp>;
  pool: Pool;
  encerrarServidor(servidor: Server): Promise<void>;
}

export async function criarAplicacao(
  databaseUrl = process.env.DATABASE_URL,
): Promise<AplicacaoComposta> {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL é obrigatória');
  }
  const pool = criarPool(databaseUrl);
  await migrar(pool);
  const categorias = new CategoriaRepositoryPg(pool);
  const despesas = new DespesaRepositoryPg(pool);
  const relogio = new RelogioSistema();

  return {
    app: criarApp({
      usuarioId: USUARIO_DEMO,
      categoriaService: new CategoriaService(categorias),
      despesaService: new DespesaService(categorias, despesas, relogio),
      consultaService: new ConsultaFinanceiraService(
        new ConsultaFinanceiraRepositoryPg(pool),
        relogio,
      ),
    }),
    pool,
    async encerrarServidor(servidor) {
      await new Promise<void>((resolve, reject) => {
        servidor.close((erro) => (erro ? reject(erro) : resolve()));
      });
      await pool.end();
    },
  };
}
