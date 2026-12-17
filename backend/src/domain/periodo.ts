import { DataCivil } from './data-civil.js';
import type { Relogio } from './relogio.js';

export class Periodo {
  private constructor(
    public readonly inicio: DataCivil,
    public readonly fimExclusivo: DataCivil,
  ) {}

  static mesAtual(relogio: Relogio, fuso: string): Periodo {
    const hoje = DataCivil.hoje(relogio, fuso).paraString();
    const ano = Number(hoje.slice(0, 4));
    const mes = Number(hoje.slice(5, 7));
    const proximoAno = mes === 12 ? ano + 1 : ano;
    const proximoMes = mes === 12 ? 1 : mes + 1;

    return new Periodo(
      DataCivil.criar(`${ano.toString().padStart(4, '0')}-${mes.toString().padStart(2, '0')}-01`),
      DataCivil.criar(
        `${proximoAno.toString().padStart(4, '0')}-${proximoMes.toString().padStart(2, '0')}-01`,
      ),
    );
  }
}
