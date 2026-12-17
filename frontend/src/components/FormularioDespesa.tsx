import { useState, type FormEvent } from 'react';

import type { Categoria, RegistrarDespesaInput } from '../types';

interface FormularioDespesaProps {
  categorias: Categoria[];
  enviando: boolean;
  onRegistrar: (input: RegistrarDespesaInput) => Promise<boolean>;
}

function hojeEmSaoPaulo(): string {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const obter = (tipo: Intl.DateTimeFormatPartTypes) =>
    partes.find((parte) => parte.type === tipo)?.value ?? '';

  return `${obter('year')}-${obter('month')}-${obter('day')}`;
}

export function FormularioDespesa({
  categorias,
  enviando,
  onRegistrar,
}: FormularioDespesaProps) {
  const [categoriaId, setCategoriaId] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState(hojeEmSaoPaulo);
  const [descricao, setDescricao] = useState('');

  async function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;

    const sucesso = await onRegistrar({
      categoriaId,
      valor,
      data,
      ...(descricao === '' ? {} : { descricao }),
    });

    if (sucesso) {
      setValor('');
      setDescricao('');
    }
  }

  return (
    <section className="entry-panel" aria-labelledby="titulo-registro">
      <div className="section-kicker">Entrada</div>
      <h2 id="titulo-registro">Registrar despesa</h2>
      <p className="section-intro">
        Anote o gasto agora. O total mensal é recalculado pelo servidor depois da confirmação.
      </p>

      <form className="expense-form" onSubmit={submeter}>
        <div className="field">
          <label htmlFor="categoria">Categoria</label>
          <select
            id="categoria"
            value={categoriaId}
            onChange={(evento) => setCategoriaId(evento.target.value)}
            required
            disabled={enviando}
          >
            <option value="">Selecione uma categoria</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="field field-value">
            <label htmlFor="valor">Valor</label>
            <div className="money-input">
              <span aria-hidden="true">R$</span>
              <input
                id="valor"
                value={valor}
                onChange={(evento) => setValor(evento.target.value)}
                inputMode="decimal"
                placeholder="0.00"
                autoComplete="off"
                required
                disabled={enviando}
              />
            </div>
            <small>Use ponto e duas casas decimais.</small>
          </div>

          <div className="field">
            <label htmlFor="data">Data</label>
            <input
              id="data"
              type="date"
              value={data}
              onChange={(evento) => setData(evento.target.value)}
              max={hojeEmSaoPaulo()}
              required
              disabled={enviando}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="descricao">
            Descrição <span>opcional</span>
          </label>
          <input
            id="descricao"
            value={descricao}
            onChange={(evento) => setDescricao(evento.target.value)}
            maxLength={255}
            placeholder="Ex.: almoço no trabalho"
            disabled={enviando}
          />
        </div>

        <button className="submit-button" type="submit" disabled={enviando}>
          <span>{enviando ? 'Registrando…' : 'Registrar despesa'}</span>
          <span aria-hidden="true">→</span>
        </button>
      </form>
    </section>
  );
}
