import { ErroDominio } from './erro-dominio.js';
import type { Relogio } from './relogio.js';

export class DataCivil {
  private constructor(public readonly valor: string) {}

  static criar(valor: string): DataCivil {
    const correspondencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
    if (!correspondencia) {
      throw new ErroDominio('DATA_INVALIDA', 'Informe uma data válida.');
    }

    const ano = Number(correspondencia[1]);
    const mes = Number(correspondencia[2]);
    const dia = Number(correspondencia[3]);
    const data = new Date(Date.UTC(ano, mes - 1, dia));

    if (
      data.getUTCFullYear() !== ano ||
      data.getUTCMonth() !== mes - 1 ||
      data.getUTCDate() !== dia
    ) {
      throw new ErroDominio('DATA_INVALIDA', 'Informe uma data válida.');
    }

    return new DataCivil(valor);
  }

  static hoje(relogio: Relogio, fuso: string): DataCivil {
    const partes = new Intl.DateTimeFormat('pt-BR', {
      timeZone: fuso,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(relogio.agora());

    const obter = (tipo: Intl.DateTimeFormatPartTypes): string => {
      const valor = partes.find((parte) => parte.type === tipo)?.value;
      if (valor === undefined) {
        throw new ErroDominio('DATA_INVALIDA', 'Não foi possível determinar a data atual.');
      }
      return valor;
    };

    return DataCivil.criar(`${obter('year')}-${obter('month')}-${obter('day')}`);
  }

  posteriorA(outra: DataCivil): boolean {
    return this.valor > outra.valor;
  }

  paraString(): string {
    return this.valor;
  }
}
