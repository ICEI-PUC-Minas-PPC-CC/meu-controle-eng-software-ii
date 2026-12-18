import { describe, expect, it } from 'vitest';

import { validarUrlBancoDescartavel } from '../support/banco-teste-seguro.js';

describe('proteção do banco de integração', () => {
  it('recusa limpar o banco persistente da aplicação', () => {
    expect(() =>
      validarUrlBancoDescartavel(
        'postgres://meucontrole:meucontrole@localhost:5432/meucontrole',
      ),
    ).toThrow(/_test/);
  });

  it('aceita um banco explicitamente descartável', () => {
    expect(
      validarUrlBancoDescartavel(
        'postgres://meucontrole:meucontrole@localhost:5433/meucontrole_test',
      ),
    ).toBe('postgres://meucontrole:meucontrole@localhost:5433/meucontrole_test');
  });
});
