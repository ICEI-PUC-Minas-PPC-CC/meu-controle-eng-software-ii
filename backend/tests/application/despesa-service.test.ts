import { beforeEach, describe, expect, it } from 'vitest';
import { DespesaService } from '../../src/application/despesa-service.js';
import type { Relogio } from '../../src/domain/relogio.js';
import {
  CategoriaRepositoryEmMemoria,
  DespesaRepositoryEmMemoria,
  EstadoEmMemoria,
} from '../support/repositories-em-memoria.js';

const ANA = '11111111-1111-4111-8111-111111111111';
const BRUNO = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const ALIMENTACAO = '22222222-2222-4222-8222-222222222222';
const TRABALHO_BRUNO = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const DESPESA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

class RelogioFixo implements Relogio {
  agora(): Date {
    return new Date('2026-12-17T15:00:00.000Z');
  }
}

describe('DespesaService', () => {
  let estado: EstadoEmMemoria;
  let service: DespesaService;

  beforeEach(() => {
    estado = new EstadoEmMemoria();
    estado.categorias.push(
      { id: ALIMENTACAO, usuarioId: ANA, nome: 'Alimentação' },
      { id: TRABALHO_BRUNO, usuarioId: BRUNO, nome: 'Trabalho' },
    );
    service = new DespesaService(
      new CategoriaRepositoryEmMemoria(estado),
      new DespesaRepositoryEmMemoria(estado),
      new RelogioFixo(),
      () => DESPESA_ID,
    );
  });

  it('registra 0.01 na categoria própria e devolve a despesa confirmada', async () => {
    const resultado = await service.registrar(ANA, {
      valor: '0.01',
      categoriaId: ALIMENTACAO,
      data: '2026-12-17',
    });

    expect(resultado).toEqual({
      id: DESPESA_ID,
      valor: '0.01',
      data: '2026-12-17',
      descricao: null,
      categoria: { id: ALIMENTACAO, nome: 'Alimentação' },
    });
    expect(estado.despesas).toHaveLength(1);
    expect(estado.despesas[0]?.valor.centavos).toBe(1n);
  });

  it.each(['0.00', '-0.01', '1.999'])(
    'rejeita %s sem persistir uma despesa',
    async (valor) => {
      await expect(
        service.registrar(ANA, { valor, categoriaId: ALIMENTACAO, data: '2026-12-17' }),
      ).rejects.toMatchObject({ codigo: 'VALOR_INVALIDO' });
      expect(estado.despesas).toHaveLength(0);
    },
  );

  it('oculta categoria de outro usuário como recurso não encontrado', async () => {
    await expect(
      service.registrar(ANA, {
        valor: '50.00',
        categoriaId: TRABALHO_BRUNO,
        data: '2026-12-17',
      }),
    ).rejects.toMatchObject({ codigo: 'RECURSO_NAO_ENCONTRADO' });
    expect(estado.despesas).toHaveLength(0);
  });

  it('rejeita data futura e descrição acima do limite sem persistir', async () => {
    await expect(
      service.registrar(ANA, {
        valor: '10.00',
        categoriaId: ALIMENTACAO,
        data: '2026-12-18',
      }),
    ).rejects.toMatchObject({ codigo: 'DATA_FUTURA' });
    await expect(
      service.registrar(ANA, {
        valor: '10.00',
        categoriaId: ALIMENTACAO,
        data: '2026-12-17',
        descricao: 'D'.repeat(256),
      }),
    ).rejects.toMatchObject({ codigo: 'DESCRICAO_LONGA' });
    expect(estado.despesas).toHaveLength(0);
  });

  it('busca somente a despesa do proprietário', async () => {
    await service.registrar(ANA, { valor: '1.00', categoriaId: ALIMENTACAO });

    await expect(service.buscar(ANA, DESPESA_ID)).resolves.toMatchObject({ id: DESPESA_ID });
    await expect(service.buscar(BRUNO, DESPESA_ID)).rejects.toMatchObject({
      codigo: 'RECURSO_NAO_ENCONTRADO',
    });
  });
});
