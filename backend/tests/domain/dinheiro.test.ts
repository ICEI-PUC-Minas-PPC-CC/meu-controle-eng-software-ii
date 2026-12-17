import { describe, expect, it } from 'vitest';
import { Dinheiro } from '../../src/domain/dinheiro.js';
import { ErroDominio } from '../../src/domain/erro-dominio.js';

describe('Dinheiro', () => {
  it('preserva a menor despesa válida como um centavo', () => {
    const dinheiro = Dinheiro.criar('0.01');

    expect(dinheiro.centavos).toBe(1n);
    expect(dinheiro.paraDecimal()).toBe('0.01');
  });

  it.each(['0.00', '-0.01', '1.999', '12,50', ' 12.50 '])(
    'rejeita o valor inválido %j sem arredondar ou normalizar',
    (valor) => {
      expect(() => Dinheiro.criar(valor)).toThrowError(
        expect.objectContaining<Partial<ErroDominio>>({ codigo: 'VALOR_INVALIDO' }),
      );
    },
  );

  it('formata centavos persistidos sem usar ponto flutuante', () => {
    expect(Dinheiro.deCentavos(12_050n).paraDecimal()).toBe('120.50');
  });
});
