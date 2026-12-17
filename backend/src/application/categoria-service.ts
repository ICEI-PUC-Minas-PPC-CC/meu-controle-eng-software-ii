import type { CategoriaDTO } from './dtos.js';
import type { CategoriaRepository } from './portas/categoria-repository.js';

export class CategoriaService {
  constructor(private readonly categorias: CategoriaRepository) {}

  async listar(usuarioId: string): Promise<CategoriaDTO[]> {
    const categorias = await this.categorias.listarDoUsuario(usuarioId);
    return categorias.map(({ id, nome }) => ({ id, nome }));
  }
}
