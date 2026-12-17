import type { RequestHandler } from 'express';

export function identidadeDemo(usuarioId: string): RequestHandler {
  return (_req, res, next) => {
    res.locals.usuarioId = usuarioId;
    next();
  };
}

export function usuarioAutenticado(locals: Record<string, unknown>): string {
  const usuarioId = locals.usuarioId;
  if (typeof usuarioId !== 'string') {
    throw new Error('Identidade de demonstração ausente');
  }
  return usuarioId;
}
