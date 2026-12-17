import type { Dashboard } from '../types';

interface DashboardMensalProps {
  dashboard: Dashboard;
}

function formatarMoeda(valor: string): string {
  const [inteiros = '0', centavos = '00'] = valor.split('.');
  const sinal = inteiros.startsWith('-') ? '-' : '';
  const absoluto = sinal === '' ? inteiros : inteiros.slice(1);
  const agrupado = BigInt(absoluto || '0').toLocaleString('pt-BR');
  return `${sinal}R$ ${agrupado},${centavos.padEnd(2, '0').slice(0, 2)}`;
}

function formatarMes(dataInicial: string): string {
  const [ano, mes] = dataInicial.split('-').map(Number);
  if (ano === undefined || mes === undefined) return dataInicial;

  const texto = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(ano, mes - 1, 1)));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function formatarData(data: string): string {
  const [ano, mes, dia] = data.split('-');
  return ano && mes && dia ? `${dia}/${mes}` : data;
}

export function DashboardMensal({ dashboard }: DashboardMensalProps) {
  return (
    <section className="ledger-panel" aria-labelledby="titulo-dashboard">
      <header className="ledger-header">
        <div>
          <div className="section-kicker">Resumo mensal</div>
          <h2 id="titulo-dashboard">{formatarMes(dashboard.periodo.inicio)}</h2>
        </div>
        <div className="month-total" aria-label={`Total do mês: ${formatarMoeda(dashboard.total)}`}>
          <span>Total registrado</span>
          <strong aria-hidden="true">{formatarMoeda(dashboard.total)}</strong>
        </div>
      </header>

      <div className="ledger-title-row" aria-hidden="true">
        <span>Movimentações recentes</span>
        <span>Valor</span>
      </div>

      {dashboard.recentes.length === 0 ? (
        <div className="empty-ledger">
          <span className="empty-mark" aria-hidden="true">—</span>
          <h3>Nenhuma despesa neste mês.</h3>
          <p>Seu primeiro lançamento aparecerá aqui e entrará no total acima.</p>
        </div>
      ) : (
        <ol className="expense-list" aria-label="Despesas recentes">
          {dashboard.recentes.map((despesa) => (
            <li key={despesa.id}>
              <span className="category-dot" aria-hidden="true" />
              <time dateTime={despesa.data}>{formatarData(despesa.data)}</time>
              <div className="expense-copy">
                <strong>{despesa.descricao || despesa.categoria.nome}</strong>
                <span>{despesa.categoria.nome}</span>
              </div>
              <span className="dot-leader" aria-hidden="true" />
              <span className="expense-value">{formatarMoeda(despesa.valor)}</span>
            </li>
          ))}
        </ol>
      )}

      <footer className="ledger-footer">
        <span>Exibindo até 10 lançamentos</span>
        <span>Atualização automática</span>
      </footer>
    </section>
  );
}
