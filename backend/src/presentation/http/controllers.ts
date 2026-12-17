import type { RequestHandler } from 'express';
import type { CategoriaService } from '../../application/categoria-service.js';
import type { ConsultaFinanceiraService } from '../../application/consulta-financeira-service.js';
import type { DespesaService } from '../../application/despesa-service.js';
import type { RegistrarDespesaInput } from '../../application/dtos.js';
import { usuarioAutenticado } from './middleware/identidade-demo.js';
import { idSchema, registrarDespesaSchema } from './schemas.js';

export function listarCategorias(categoriaService: CategoriaService): RequestHandler {
  return async (_req, res) => {
    const categorias = await categoriaService.listar(usuarioAutenticado(res.locals));
    res.status(200).json({ categorias });
  };
}

export function registrarDespesa(despesaService: DespesaService): RequestHandler {
  return async (req, res) => {
    const dados = registrarDespesaSchema.parse(req.body);
    const input: RegistrarDespesaInput = {
      valor: dados.valor,
      categoriaId: dados.categoriaId,
      ...(dados.data === undefined ? {} : { data: dados.data }),
      ...(dados.descricao === undefined ? {} : { descricao: dados.descricao }),
    };
    const despesa = await despesaService.registrar(usuarioAutenticado(res.locals), input);
    res.location(`/api/despesas/${despesa.id}`).status(201).json(despesa);
  };
}

export function buscarDespesa(despesaService: DespesaService): RequestHandler {
  return async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const despesa = await despesaService.buscar(usuarioAutenticado(res.locals), id);
    res.status(200).json(despesa);
  };
}

export function consultarDashboard(consultaService: ConsultaFinanceiraService): RequestHandler {
  return async (_req, res) => {
    const dashboard = await consultaService.consultarDashboard(usuarioAutenticado(res.locals));
    res.status(200).json(dashboard);
  };
}
