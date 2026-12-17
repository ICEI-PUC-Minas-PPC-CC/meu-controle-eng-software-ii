import { z } from 'zod';

export const registrarDespesaSchema = z.object({
  valor: z.string(),
  categoriaId: z.uuid(),
  data: z.string().optional(),
  descricao: z.string().optional(),
});

export const idSchema = z.uuid();
