import { describe, expect, it } from 'vitest';
import { DataCivil } from '../../src/domain/data-civil.js';
import { Periodo } from '../../src/domain/periodo.js';
import type { Relogio } from '../../src/domain/relogio.js';

class RelogioFixo implements Relogio {
  constructor(private readonly instante: Date) {}

  agora(): Date {
    return new Date(this.instante);
  }
}

describe('DataCivil e Periodo', () => {
  it('rejeita uma data inexistente no calendário', () => {
    expect(() => DataCivil.criar('2026-02-30')).toThrowError(
      expect.objectContaining({ codigo: 'DATA_INVALIDA' }),
    );
  });

  it('mantém novembro antes da meia-noite em São Paulo', () => {
    const relogio = new RelogioFixo(new Date('2026-12-01T02:59:00.000Z'));

    expect(DataCivil.hoje(relogio, 'America/Sao_Paulo').paraString()).toBe('2026-11-30');
    expect(Periodo.mesAtual(relogio, 'America/Sao_Paulo')).toMatchObject({
      inicio: expect.objectContaining({ valor: '2026-11-01' }),
      fimExclusivo: expect.objectContaining({ valor: '2026-12-01' }),
    });
  });

  it('inicia dezembro exatamente à meia-noite em São Paulo', () => {
    const relogio = new RelogioFixo(new Date('2026-12-01T03:00:00.000Z'));

    expect(DataCivil.hoje(relogio, 'America/Sao_Paulo').paraString()).toBe('2026-12-01');
    expect(Periodo.mesAtual(relogio, 'America/Sao_Paulo')).toMatchObject({
      inicio: expect.objectContaining({ valor: '2026-12-01' }),
      fimExclusivo: expect.objectContaining({ valor: '2027-01-01' }),
    });
  });
});
