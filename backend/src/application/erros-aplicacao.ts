export class ErroAplicacao extends Error {
  constructor(
    public readonly codigo: string,
    mensagem: string,
  ) {
    super(mensagem);
    this.name = 'ErroAplicacao';
  }
}

export class RecursoNaoEncontrado extends ErroAplicacao {
  constructor() {
    super('RECURSO_NAO_ENCONTRADO', 'Recurso não encontrado.');
    this.name = 'RecursoNaoEncontrado';
  }
}
