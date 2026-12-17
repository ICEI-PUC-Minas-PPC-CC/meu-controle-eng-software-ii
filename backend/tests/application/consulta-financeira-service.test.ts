import { describe, expect, it } from 'vitest';
import { ConsultaFinanceiraService } from '../../src/application/consulta-financeira-service.js';
import { DataCivil } from '../../src/domain/data-civil.js';
import { Despesa } from '../../src/domain/despesa.js';
import { Dinheiro } from '../../src/domain/dinheiro.js';
import type { Relogio } from '../../src/domain/relogio.js';
import {
  ConsultaFinanceiraRepositoryEmMemoria,
  EstadoEmMemoria,
} from '../support/repositories-em-memoria.js';

const ANA = '11111111-1111-4111-8111-111111111111';
const ALIMENTACAO = '22222222-2222-4222-8222-222222222222';

class RelogioNovembro implements Relogio {
  agora(): Date {
    return new Date('2026-11-15T15:00:00.000Z');
  }
}

function id(numero: number): string {
  return `00000000-0000-4000-8000-${numero.toString().padStart(12, '0')}`;
}

describe('ConsultaFinanceiraService', () => {
  it('devolve total zero e lista vazia quando não há despesas no mês', async () => {
    const estado = new EstadoEmMemoria();
    const service = new ConsultaFinanceiraService(
      new ConsultaFinanceiraRepositoryEmMemoria(estado),
      new RelogioNovembro(),
    );

    await expect(service.consultarDashboard(ANA)).resolves.toEqual({
      periodo: { inicio: '2026-11-01', fimExclusivo: '2026-12-01' },
      total: '0.00',
      recentes: [],
    });
  });

  it('soma somente o mês atual e limita os recentes a dez em ordem determinística', async () => {
    const estado = new EstadoEmMemoria();
    estado.categorias.push({ id: ALIMENTACAO, usuarioId: ANA, nome: 'Alimentação' });

    for (let numero = 1; numero <= 12; numero += 1) {
      const dia = numero >= 11 ? 12 : numero;
      estado.despesas.push(
        Despesa.criar(
          {
            id: id(numero),
            usuarioId: ANA,
            categoriaId: ALIMENTACAO,
            valor: Dinheiro.criar('1.00'),
            data: `2026-11-${dia.toString().padStart(2, '0')}`,
            descricao: `E${numero.toString().padStart(2, '0')}`,
          },
          DataCivil.criar('2026-11-15'),
        ),
      );
    }
    estado.despesas.push(
      Despesa.criar(
        {
          id: id(99),
          usuarioId: ANA,
          categoriaId: ALIMENTACAO,
          valor: Dinheiro.criar('100.00'),
          data: '2026-10-31',
        },
        DataCivil.criar('2026-11-15'),
      ),
    );
    const service = new ConsultaFinanceiraService(
      new ConsultaFinanceiraRepositoryEmMemoria(estado),
      new RelogioNovembro(),
    );

    const dashboard = await service.consultarDashboard(ANA);

    expect(dashboard.total).toBe('12.00');
    expect(dashboard.recentes).toHaveLength(10);
    expect(dashboard.recentes.slice(0, 2).map((item) => item.descricao)).toEqual(['E12', 'E11']);
    expect(dashboard.recentes.map((item) => item.descricao)).not.toContain('E01');
    expect(dashboard.recentes.map((item) => item.descricao)).not.toContain('E02');
    expect(dashboard.recentes.map((item) => item.valor)).not.toContain('100.00');
  });
});
