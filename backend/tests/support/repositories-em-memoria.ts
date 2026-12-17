import type {
  CategoriaRegistro,
  CategoriaRepository,
} from '../../src/application/portas/categoria-repository.js';
import type {
  ConsultaFinanceiraRepository,
  DashboardRegistro,
} from '../../src/application/portas/consulta-financeira-repository.js';
import type { DespesaRepository } from '../../src/application/portas/despesa-repository.js';
import type { Despesa } from '../../src/domain/despesa.js';
import type { Periodo } from '../../src/domain/periodo.js';

export class EstadoEmMemoria {
  readonly categorias: CategoriaRegistro[] = [];
  readonly despesas: Despesa[] = [];
}

export class CategoriaRepositoryEmMemoria implements CategoriaRepository {
  constructor(private readonly estado: EstadoEmMemoria) {}

  async listarDoUsuario(usuarioId: string): Promise<CategoriaRegistro[]> {
    return this.estado.categorias.filter((categoria) => categoria.usuarioId === usuarioId);
  }

  async buscarDoUsuario(id: string, usuarioId: string): Promise<CategoriaRegistro | null> {
    return (
      this.estado.categorias.find(
        (categoria) => categoria.id === id && categoria.usuarioId === usuarioId,
      ) ?? null
    );
  }
}

export class DespesaRepositoryEmMemoria implements DespesaRepository {
  constructor(private readonly estado: EstadoEmMemoria) {}

  async salvar(despesa: Despesa): Promise<void> {
    this.estado.despesas.push(despesa);
  }

  async buscarDoUsuario(id: string, usuarioId: string): Promise<Despesa | null> {
    return (
      this.estado.despesas.find(
        (despesa) => despesa.id === id && despesa.usuarioId === usuarioId,
      ) ?? null
    );
  }
}

export class ConsultaFinanceiraRepositoryEmMemoria implements ConsultaFinanceiraRepository {
  constructor(private readonly estado: EstadoEmMemoria) {}

  async obterDashboard(
    usuarioId: string,
    periodo: Periodo,
    limite: number,
  ): Promise<DashboardRegistro> {
    const despesas = this.estado.despesas.filter((despesa) => {
      const data = despesa.data.paraString();
      return (
        despesa.usuarioId === usuarioId &&
        data >= periodo.inicio.paraString() &&
        data < periodo.fimExclusivo.paraString()
      );
    });
    const totalCentavos = despesas.reduce((total, despesa) => total + despesa.valor.centavos, 0n);
    const recentes = despesas
      .toSorted((a, b) => {
        const porData = b.data.paraString().localeCompare(a.data.paraString());
        return porData === 0 ? b.id.localeCompare(a.id) : porData;
      })
      .slice(0, limite)
      .map((despesa) => {
        const categoria = this.estado.categorias.find(
          (item) => item.id === despesa.categoriaId && item.usuarioId === usuarioId,
        );
        if (!categoria) {
          throw new Error('Categoria da fixture não encontrada');
        }
        return {
          id: despesa.id,
          valorCentavos: despesa.valor.centavos,
          data: despesa.data.paraString(),
          descricao: despesa.descricao,
          categoria: { id: categoria.id, nome: categoria.nome },
        };
      });

    return { totalCentavos, recentes };
  }
}
