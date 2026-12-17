import { randomUUID } from 'node:crypto';
import { DataCivil } from '../domain/data-civil.js';
import { Despesa } from '../domain/despesa.js';
import { Dinheiro } from '../domain/dinheiro.js';
import type { Relogio } from '../domain/relogio.js';
import type { DespesaDTO, RegistrarDespesaInput } from './dtos.js';
import { RecursoNaoEncontrado } from './erros-aplicacao.js';
import type {
  CategoriaRegistro,
  CategoriaRepository,
} from './portas/categoria-repository.js';
import type { DespesaRepository } from './portas/despesa-repository.js';

const FUSO_NEGOCIO = 'America/Sao_Paulo';

export class DespesaService {
  constructor(
    private readonly categorias: CategoriaRepository,
    private readonly despesas: DespesaRepository,
    private readonly relogio: Relogio,
    private readonly gerarId: () => string = randomUUID,
  ) {}

  async registrar(usuarioId: string, input: RegistrarDespesaInput): Promise<DespesaDTO> {
    const categoria = await this.categorias.buscarDoUsuario(input.categoriaId, usuarioId);
    if (!categoria) {
      throw new RecursoNaoEncontrado();
    }

    const hoje = DataCivil.hoje(this.relogio, FUSO_NEGOCIO);
    const despesa = Despesa.criar(
      {
        id: this.gerarId(),
        usuarioId,
        categoriaId: categoria.id,
        valor: Dinheiro.criar(input.valor),
        ...(input.data === undefined ? {} : { data: input.data }),
        ...(input.descricao === undefined ? {} : { descricao: input.descricao }),
      },
      hoje,
    );

    await this.despesas.salvar(despesa);
    return this.paraDTO(despesa, categoria);
  }

  async buscar(usuarioId: string, id: string): Promise<DespesaDTO> {
    const despesa = await this.despesas.buscarDoUsuario(id, usuarioId);
    if (!despesa) {
      throw new RecursoNaoEncontrado();
    }
    const categoria = await this.categorias.buscarDoUsuario(despesa.categoriaId, usuarioId);
    if (!categoria) {
      throw new RecursoNaoEncontrado();
    }
    return this.paraDTO(despesa, categoria);
  }

  private paraDTO(despesa: Despesa, categoria: CategoriaRegistro): DespesaDTO {
    return {
      id: despesa.id,
      valor: despesa.valor.paraDecimal(),
      data: despesa.data.paraString(),
      descricao: despesa.descricao,
      categoria: { id: categoria.id, nome: categoria.nome },
    };
  }
}
