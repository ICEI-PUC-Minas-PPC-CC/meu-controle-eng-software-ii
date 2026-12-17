import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { CategoriaService } from '../../src/application/categoria-service.js';
import { ConsultaFinanceiraService } from '../../src/application/consulta-financeira-service.js';
import { DespesaService } from '../../src/application/despesa-service.js';
import type { DespesaRepository } from '../../src/application/portas/despesa-repository.js';
import { criarApp } from '../../src/presentation/http/app.js';
import type { Relogio } from '../../src/domain/relogio.js';
import {
  CategoriaRepositoryEmMemoria,
  ConsultaFinanceiraRepositoryEmMemoria,
  DespesaRepositoryEmMemoria,
  EstadoEmMemoria,
} from '../support/repositories-em-memoria.js';

const ANA = '11111111-1111-4111-8111-111111111111';
const BRUNO = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const ALIMENTACAO = '22222222-2222-4222-8222-222222222222';
const CATEGORIA_BRUNO = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const DESPESA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

class RelogioFixo implements Relogio {
  agora(): Date {
    return new Date('2026-12-17T15:00:00.000Z');
  }
}

function montarAplicacao(despesasAlternativas?: DespesaRepository) {
  const estado = new EstadoEmMemoria();
  estado.categorias.push(
    { id: ALIMENTACAO, usuarioId: ANA, nome: 'Alimentação' },
    { id: CATEGORIA_BRUNO, usuarioId: BRUNO, nome: 'Trabalho' },
  );
  const categorias = new CategoriaRepositoryEmMemoria(estado);
  const despesas = despesasAlternativas ?? new DespesaRepositoryEmMemoria(estado);
  const relogio = new RelogioFixo();
  const app = criarApp({
    usuarioId: ANA,
    categoriaService: new CategoriaService(categorias),
    despesaService: new DespesaService(categorias, despesas, relogio, () => DESPESA),
    consultaService: new ConsultaFinanceiraService(
      new ConsultaFinanceiraRepositoryEmMemoria(estado),
      relogio,
    ),
    registrarErro: () => undefined,
  });

  return { app, estado };
}

describe('API da fatia principal', () => {
  let contexto: ReturnType<typeof montarAplicacao>;

  beforeEach(() => {
    contexto = montarAplicacao();
  });

  it('lista categorias próprias e dashboard vazio', async () => {
    const categorias = await request(contexto.app).get('/api/categorias');
    const dashboard = await request(contexto.app).get('/api/dashboard');

    expect(categorias.status).toBe(200);
    expect(categorias.body).toEqual({
      categorias: [{ id: ALIMENTACAO, nome: 'Alimentação' }],
    });
    expect(dashboard.status).toBe(200);
    expect(dashboard.body).toEqual({
      periodo: { inicio: '2026-12-01', fimExclusivo: '2027-01-01' },
      total: '0.00',
      recentes: [],
    });
  });

  it('cria despesa, ignora usuarioId do corpo e expõe Location consultável', async () => {
    const criacao = await request(contexto.app).post('/api/despesas').send({
      usuarioId: BRUNO,
      valor: '0.01',
      categoriaId: ALIMENTACAO,
      data: '2026-12-17',
    });

    expect(criacao.status).toBe(201);
    expect(criacao.headers.location).toBe(`/api/despesas/${DESPESA}`);
    expect(criacao.body).toMatchObject({ id: DESPESA, valor: '0.01' });
    expect(contexto.estado.despesas[0]?.usuarioId).toBe(ANA);

    const consulta = await request(contexto.app).get(`/api/despesas/${DESPESA}`);
    expect(consulta.status).toBe(200);
    expect(consulta.body).toEqual(criacao.body);
  });

  it('retorna 400 para valor com tipo JSON incorreto', async () => {
    const resposta = await request(contexto.app).post('/api/despesas').send({
      valor: 12.5,
      categoriaId: ALIMENTACAO,
    });

    expect(resposta.status).toBe(400);
    expect(resposta.body).toEqual({
      erro: { codigo: 'REQUISICAO_INVALIDA', mensagem: 'Revise os dados enviados.' },
    });
    expect(contexto.estado.despesas).toHaveLength(0);
  });

  it.each([' 12.50 ', '12,50', '1.999'])(
    'retorna 422 para valor decimal inválido %j',
    async (valor) => {
      const resposta = await request(contexto.app).post('/api/despesas').send({
        valor,
        categoriaId: ALIMENTACAO,
      });

      expect(resposta.status).toBe(422);
      expect(resposta.body.erro.codigo).toBe('VALOR_INVALIDO');
      expect(contexto.estado.despesas).toHaveLength(0);
    },
  );

  it('retorna o mesmo 404 para categoria alheia ou inexistente', async () => {
    for (const categoriaId of [CATEGORIA_BRUNO, 'dddddddd-dddd-4ddd-8ddd-dddddddddddd']) {
      const resposta = await request(contexto.app).post('/api/despesas').send({
        valor: '10.00',
        categoriaId,
      });
      expect(resposta.status).toBe(404);
      expect(resposta.body).toEqual({
        erro: { codigo: 'RECURSO_NAO_ENCONTRADO', mensagem: 'Recurso não encontrado.' },
      });
    }
    expect(contexto.estado.despesas).toHaveLength(0);
  });

  it('não expõe detalhes quando o Repository falha inesperadamente', async () => {
    const falha: DespesaRepository = {
      salvar: async () => {
        throw new Error('SQL password=segredo SELECT * FROM despesas');
      },
      buscarDoUsuario: async () => null,
    };
    const { app } = montarAplicacao(falha);

    const resposta = await request(app).post('/api/despesas').send({
      valor: '10.00',
      categoriaId: ALIMENTACAO,
    });

    expect(resposta.status).toBe(500);
    expect(resposta.body).toEqual({
      erro: { codigo: 'ERRO_INTERNO', mensagem: 'Não foi possível concluir a operação.' },
    });
    expect(JSON.stringify(resposta.body)).not.toMatch(/SQL|segredo|stack/i);
  });
});
