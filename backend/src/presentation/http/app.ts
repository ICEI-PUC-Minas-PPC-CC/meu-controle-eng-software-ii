import express, { type ErrorRequestHandler, type Express } from 'express';
import { ZodError } from 'zod';
import type { CategoriaService } from '../../application/categoria-service.js';
import type { ConsultaFinanceiraService } from '../../application/consulta-financeira-service.js';
import type { DespesaService } from '../../application/despesa-service.js';
import { RecursoNaoEncontrado } from '../../application/erros-aplicacao.js';
import { ErroDominio } from '../../domain/erro-dominio.js';
import {
  buscarDespesa,
  consultarDashboard,
  listarCategorias,
  registrarDespesa,
} from './controllers.js';
import { identidadeDemo } from './middleware/identidade-demo.js';

export interface DependenciasHttp {
  usuarioId: string;
  categoriaService: CategoriaService;
  despesaService: DespesaService;
  consultaService: ConsultaFinanceiraService;
  registrarErro?: (erro: unknown) => void;
}

export function criarApp(dependencias: DependenciasHttp): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.use(identidadeDemo(dependencias.usuarioId));

  app.get('/api/categorias', listarCategorias(dependencias.categoriaService));
  app.post('/api/despesas', registrarDespesa(dependencias.despesaService));
  app.get('/api/despesas/:id', buscarDespesa(dependencias.despesaService));
  app.get('/api/dashboard', consultarDashboard(dependencias.consultaService));

  const tratarErro: ErrorRequestHandler = (erro, _req, res, _next) => {
    if (erro instanceof ZodError || (erro instanceof SyntaxError && 'body' in erro)) {
      res.status(400).json({
        erro: { codigo: 'REQUISICAO_INVALIDA', mensagem: 'Revise os dados enviados.' },
      });
      return;
    }
    if (erro instanceof RecursoNaoEncontrado) {
      res.status(404).json({ erro: { codigo: erro.codigo, mensagem: erro.message } });
      return;
    }
    if (erro instanceof ErroDominio) {
      res.status(422).json({ erro: { codigo: erro.codigo, mensagem: erro.message } });
      return;
    }

    (dependencias.registrarErro ?? console.error)(erro);
    res.status(500).json({
      erro: { codigo: 'ERRO_INTERNO', mensagem: 'Não foi possível concluir a operação.' },
    });
  };
  app.use(tratarErro);

  return app;
}
