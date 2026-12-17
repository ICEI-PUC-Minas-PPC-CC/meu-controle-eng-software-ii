import { Dinheiro } from '../domain/dinheiro.js';
import { Periodo } from '../domain/periodo.js';
import type { Relogio } from '../domain/relogio.js';
import type { DashboardDTO } from './dtos.js';
import type { ConsultaFinanceiraRepository } from './portas/consulta-financeira-repository.js';

const FUSO_NEGOCIO = 'America/Sao_Paulo';

export class ConsultaFinanceiraService {
  constructor(
    private readonly consultas: ConsultaFinanceiraRepository,
    private readonly relogio: Relogio,
  ) {}

  async consultarDashboard(usuarioId: string): Promise<DashboardDTO> {
    const periodo = Periodo.mesAtual(this.relogio, FUSO_NEGOCIO);
    const resultado = await this.consultas.obterDashboard(usuarioId, periodo, 10);

    return {
      periodo: {
        inicio: periodo.inicio.paraString(),
        fimExclusivo: periodo.fimExclusivo.paraString(),
      },
      total: Dinheiro.deCentavos(resultado.totalCentavos).paraDecimal(),
      recentes: resultado.recentes.map((despesa) => ({
        id: despesa.id,
        valor: Dinheiro.deCentavos(despesa.valorCentavos).paraDecimal(),
        data: despesa.data,
        descricao: despesa.descricao,
        categoria: despesa.categoria,
      })),
    };
  }
}
