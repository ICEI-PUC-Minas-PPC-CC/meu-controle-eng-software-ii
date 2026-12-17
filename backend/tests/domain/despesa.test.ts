import { describe, expect, it } from 'vitest';
import { DataCivil } from '../../src/domain/data-civil.js';
import { Despesa } from '../../src/domain/despesa.js';
import { Dinheiro } from '../../src/domain/dinheiro.js';

const hoje = DataCivil.criar('2026-12-17');

function criarDespesa(data?: string, descricao?: string): Despesa {
  return Despesa.criar(
    {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      usuarioId: '11111111-1111-4111-8111-111111111111',
      categoriaId: '22222222-2222-4222-8222-222222222222',
      valor: Dinheiro.criar('10.00'),
      ...(data === undefined ? {} : { data }),
      ...(descricao === undefined ? {} : { descricao }),
    },
    hoje,
  );
}

describe('Despesa', () => {
  it('usa hoje quando a data é omitida e aceita descrição ausente', () => {
    const despesa = criarDespesa();

    expect(despesa.data.paraString()).toBe('2026-12-17');
    expect(despesa.descricao).toBeNull();
  });

  it('aceita data passada e descrição com 255 caracteres', () => {
    const despesa = criarDespesa('2026-12-16', 'D'.repeat(255));

    expect(despesa.data.paraString()).toBe('2026-12-16');
    expect(despesa.descricao).toHaveLength(255);
  });

  it('rejeita data futura', () => {
    expect(() => criarDespesa('2026-12-18')).toThrowError(
      expect.objectContaining({ codigo: 'DATA_FUTURA' }),
    );
  });

  it('rejeita descrição com 256 caracteres', () => {
    expect(() => criarDespesa('2026-12-17', 'D'.repeat(256))).toThrowError(
      expect.objectContaining({ codigo: 'DESCRICAO_LONGA' }),
    );
  });

  it('normaliza descrição vazia após trim para ausência', () => {
    expect(criarDespesa('2026-12-17', '   ').descricao).toBeNull();
  });
});
