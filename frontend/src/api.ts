import type { Categoria, Dashboard, Despesa, RegistrarDespesaInput } from './types';

interface CorpoErro {
  erro?: {
    mensagem?: string;
  };
}

export class ErroApi extends Error {
  constructor(
    readonly status: number,
    mensagem: string,
  ) {
    super(mensagem);
    this.name = 'ErroApi';
  }
}

async function requisitar<T>(caminho: string, init?: RequestInit): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(caminho, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...init?.headers,
      },
    });
  } catch {
    throw new ErroApi(0, 'Não foi possível conectar ao servidor.');
  }

  const corpo: unknown = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const corpoErro =
      typeof corpo === 'object' && corpo !== null ? (corpo as CorpoErro) : null;
    const mensagem =
      corpoErro?.erro?.mensagem
        ? corpoErro.erro.mensagem
        : 'Não foi possível concluir a operação.';
    throw new ErroApi(resposta.status, mensagem);
  }

  return corpo as T;
}

export async function listarCategorias(): Promise<Categoria[]> {
  const corpo = await requisitar<{ categorias: Categoria[] }>('/api/categorias');
  return corpo.categorias;
}

export function consultarDashboard(): Promise<Dashboard> {
  return requisitar<Dashboard>('/api/dashboard');
}

export function registrarDespesa(input: RegistrarDespesaInput): Promise<Despesa> {
  return requisitar<Despesa>('/api/despesas', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
