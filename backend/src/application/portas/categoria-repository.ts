export interface CategoriaRegistro {
  id: string;
  usuarioId: string;
  nome: string;
}

export interface CategoriaRepository {
  listarDoUsuario(usuarioId: string): Promise<CategoriaRegistro[]>;
  buscarDoUsuario(id: string, usuarioId: string): Promise<CategoriaRegistro | null>;
}
