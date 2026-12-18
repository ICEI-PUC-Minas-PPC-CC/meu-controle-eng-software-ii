import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ConsultaFinanceiraService } from '../../src/application/consulta-financeira-service.js';
import { DespesaService } from '../../src/application/despesa-service.js';
import { DataCivil } from '../../src/domain/data-civil.js';
import { Despesa } from '../../src/domain/despesa.js';
import { Dinheiro } from '../../src/domain/dinheiro.js';
import type { Relogio } from '../../src/domain/relogio.js';
import { criarPool } from '../../src/infrastructure/database/pool.js';
import { migrar } from '../../src/infrastructure/database/migrar.js';
import { CategoriaRepositoryPg } from '../../src/infrastructure/repositories/categoria-repository-pg.js';
import { ConsultaFinanceiraRepositoryPg } from '../../src/infrastructure/repositories/consulta-financeira-repository-pg.js';
import { DespesaRepositoryPg } from '../../src/infrastructure/repositories/despesa-repository-pg.js';
import { validarUrlBancoDescartavel } from '../support/banco-teste-seguro.js';

const urlInformada = process.env.TEST_DATABASE_URL;
const url = urlInformada ? validarUrlBancoDescartavel(urlInformada) : undefined;
const ANA = '11111111-1111-4111-8111-111111111111';
const BRUNO = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const CATEGORIA_BRUNO = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

class RelogioFixo implements Relogio {
  agora(): Date {
    return new Date('2026-12-17T15:00:00.000Z');
  }
}

describe.runIf(Boolean(url))('adaptação PostgreSQL', () => {
  const pool = criarPool(url ?? '');

  beforeAll(async () => {
    await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
    await migrar(pool);
  });

  afterAll(async () => {
    await pool.end();
  });

  it('migra dados demo, persiste 0.01 e projeta o dashboard', async () => {
    const categorias = new CategoriaRepositoryPg(pool);
    const despesas = new DespesaRepositoryPg(pool);
    const relogio = new RelogioFixo();
    const service = new DespesaService(
      categorias,
      despesas,
      relogio,
      () => 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    );
    const consulta = new ConsultaFinanceiraService(
      new ConsultaFinanceiraRepositoryPg(pool),
      relogio,
    );

    const categoriasDemo = await categorias.listarDoUsuario(ANA);
    expect(categoriasDemo.map((categoria) => categoria.nome)).toEqual([
      'Alimentação',
      'Lazer',
      'Transporte',
    ]);

    const criada = await service.registrar(ANA, {
      valor: '0.01',
      categoriaId: categoriasDemo[0]?.id ?? '',
      data: '2026-12-17',
    });

    expect(criada.valor).toBe('0.01');
    await expect(consulta.consultarDashboard(ANA)).resolves.toMatchObject({
      total: '0.01',
      recentes: [{ id: criada.id, valor: '0.01' }],
    });
  });

  it('impede por FK composta uma despesa ligada à categoria de outro usuário', async () => {
    await pool.query('INSERT INTO usuarios (id, nome) VALUES ($1, $2)', [BRUNO, 'Bruno']);
    await pool.query(
      `INSERT INTO categorias (id, usuario_id, nome, nome_normalizado, origem)
       VALUES ($1, $2, 'Trabalho', 'trabalho', 'PERSONALIZADA')`,
      [CATEGORIA_BRUNO, BRUNO],
    );
    const despesas = new DespesaRepositoryPg(pool);
    const despesaInvalida = Despesa.criar(
      {
        id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
        usuarioId: ANA,
        categoriaId: CATEGORIA_BRUNO,
        valor: Dinheiro.criar('10.00'),
        data: '2026-12-17',
      },
      DataCivil.criar('2026-12-17'),
    );

    await expect(despesas.salvar(despesaInvalida)).rejects.toMatchObject({ code: '23503' });
  });
});
