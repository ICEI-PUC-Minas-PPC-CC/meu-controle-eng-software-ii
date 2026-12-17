import { ErroDominio } from './erro-dominio.js';

export class Dinheiro {
  private constructor(public readonly centavos: bigint) {}

  static criar(valor: string): Dinheiro {
    const correspondencia = /^(\d+)(?:\.(\d{1,2}))?$/.exec(valor);
    if (!correspondencia) {
      throw new ErroDominio('VALOR_INVALIDO', 'Informe um valor positivo com até duas casas decimais.');
    }

    const reais = BigInt(correspondencia[1] ?? '0');
    const fracao = BigInt((correspondencia[2] ?? '').padEnd(2, '0') || '0');
    const centavos = reais * 100n + fracao;
    if (centavos <= 0n) {
      throw new ErroDominio('VALOR_INVALIDO', 'Informe um valor maior que zero.');
    }

    return new Dinheiro(centavos);
  }

  static deCentavos(centavos: bigint): Dinheiro {
    if (centavos < 0n) {
      throw new ErroDominio('VALOR_INVALIDO', 'O total não pode ser negativo.');
    }
    return new Dinheiro(centavos);
  }

  paraDecimal(): string {
    const reais = this.centavos / 100n;
    const fracao = (this.centavos % 100n).toString().padStart(2, '0');
    return `${reais}.${fracao}`;
  }
}
