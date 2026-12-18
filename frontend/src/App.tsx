import { useCallback, useEffect, useState } from 'react';

import { consultarDashboard, ErroApi, listarCategorias, registrarDespesa } from './api';
import { DashboardMensal } from './components/DashboardMensal';
import { FormularioDespesa } from './components/FormularioDespesa';
import type { Categoria, Dashboard, RegistrarDespesaInput } from './types';

function mensagemDoErro(erro: unknown): string {
  return erro instanceof ErroApi ? erro.message : 'Não foi possível concluir a operação.';
}

export function App() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erroInicial, setErroInicial] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [atualizandoResumo, setAtualizandoResumo] = useState(false);
  const [mensagem, setMensagem] = useState<{
    tipo: 'sucesso' | 'erro' | 'aviso';
    texto: string;
  } | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErroInicial(null);
    try {
      const [novasCategorias, novoDashboard] = await Promise.all([
        listarCategorias(),
        consultarDashboard(),
      ]);
      setCategorias(novasCategorias);
      setDashboard(novoDashboard);
    } catch (erro) {
      setErroInicial(mensagemDoErro(erro));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function registrar(input: RegistrarDespesaInput): Promise<boolean> {
    if (enviando) return false;
    setEnviando(true);
    setMensagem(null);

    try {
      try {
        await registrarDespesa(input);
      } catch (erro) {
        setMensagem({ tipo: 'erro', texto: mensagemDoErro(erro) });
        return false;
      }

      try {
        const resumoAtualizado = await consultarDashboard();
        setDashboard(resumoAtualizado);
        setMensagem({
          tipo: 'sucesso',
          texto: 'Despesa registrada. O resumo do mês foi atualizado.',
        });
      } catch {
        setMensagem({
          tipo: 'aviso',
          texto: 'Despesa registrada, mas o resumo não pôde ser atualizado.',
        });
      }
      return true;
    } finally {
      setEnviando(false);
    }
  }

  async function atualizarResumo() {
    if (atualizandoResumo) return;
    setAtualizandoResumo(true);
    try {
      const resumoAtualizado = await consultarDashboard();
      setDashboard(resumoAtualizado);
      setMensagem({ tipo: 'sucesso', texto: 'Resumo mensal atualizado.' });
    } catch {
      setMensagem({
        tipo: 'aviso',
        texto: 'Despesa registrada, mas o resumo não pôde ser atualizado.',
      });
    } finally {
      setAtualizandoResumo(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Meu Controle — página inicial">
          <span className="brand-mark" aria-hidden="true">MC</span>
          <span>Meu Controle</span>
        </a>
        <div className="demo-identity">
          <span className="status-dot" aria-hidden="true" />
          Ambiente de demonstração
        </div>
      </header>

      <main>
        <header className="page-heading">
          <div>
            <p className="eyebrow">Finanças pessoais, sem ruído</p>
            <h1>Registre hoje.<br />Entenda o mês.</h1>
          </div>
          <p className="heading-note">
            Uma visão direta dos seus gastos, do lançamento ao total consolidado.
          </p>
        </header>

        {carregando ? (
          <div className="loading-state" role="status">
            <span aria-hidden="true" />
            Preparando seu controle…
          </div>
        ) : erroInicial !== null ? (
          <section className="load-error" role="alert">
            <p>{erroInicial}</p>
            <button type="button" onClick={() => void carregar()}>
              Tentar novamente
            </button>
          </section>
        ) : dashboard !== null ? (
          <>
            {mensagem !== null && (
              <div
                className={`feedback feedback-${mensagem.tipo}`}
                role={mensagem.tipo === 'erro' ? 'alert' : 'status'}
              >
                <span className="feedback-mark" aria-hidden="true">
                  {mensagem.tipo === 'sucesso' ? '✓' : '!'}
                </span>
                <p>{mensagem.texto}</p>
                {mensagem.tipo === 'aviso' && (
                  <button
                    type="button"
                    onClick={() => void atualizarResumo()}
                    disabled={atualizandoResumo}
                  >
                    {atualizandoResumo ? 'Atualizando…' : 'Atualizar resumo'}
                  </button>
                )}
              </div>
            )}
            <div className="control-desk">
              <FormularioDespesa
                categorias={categorias}
                enviando={enviando}
                onRegistrar={registrar}
              />
              <DashboardMensal dashboard={dashboard} />
            </div>
          </>
        ) : null}
      </main>

      <footer className="page-footer">
        <span>Meu Controle · MVP Sprint 5</span>
        <span>Valores persistidos com segurança no servidor</span>
      </footer>
    </div>
  );
}
