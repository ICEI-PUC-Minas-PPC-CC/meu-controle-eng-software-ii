import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from './App';
import {
  ErroApi,
  consultarDashboard,
  listarCategorias,
  registrarDespesa,
} from './api';

vi.mock('./api', async (importOriginal) => {
  const original = await importOriginal<typeof import('./api')>();

  return {
    ...original,
    consultarDashboard: vi.fn(),
    listarCategorias: vi.fn(),
    registrarDespesa: vi.fn(),
  };
});

const categoria = {
  id: '22222222-2222-4222-8222-222222222222',
  nome: 'Alimentação',
};

const dashboardVazio = {
  periodo: { inicio: '2026-12-01', fimExclusivo: '2027-01-01' },
  total: '0.00',
  recentes: [],
};

const mocks = {
  consultarDashboard: vi.mocked(consultarDashboard),
  listarCategorias: vi.mocked(listarCategorias),
  registrarDespesa: vi.mocked(registrarDespesa),
};

describe('App', () => {
  beforeEach(() => {
    mocks.listarCategorias.mockResolvedValue([categoria]);
    mocks.consultarDashboard.mockResolvedValue(dashboardVazio);
    mocks.registrarDespesa.mockResolvedValue({
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      categoria,
      valor: '12.50',
      data: '2026-12-17',
      descricao: 'Almoço',
    });
  });

  it('carrega as categorias e apresenta o estado mensal vazio', async () => {
    render(<App />);

    expect(await screen.findByRole('option', { name: 'Alimentação' })).toBeInTheDocument();
    expect(screen.getByText('Nenhuma despesa neste mês.')).toBeInTheDocument();
    expect(screen.getByText('R$ 0,00')).toBeInTheDocument();
  });

  it('registra uma única despesa, bloqueia cliques repetidos e atualiza o dashboard', async () => {
    const user = userEvent.setup();
    let concluirRegistro!: () => void;
    const registroPendente = new Promise<void>((resolve) => {
      concluirRegistro = resolve;
    });

    mocks.registrarDespesa.mockImplementationOnce(async () => {
      await registroPendente;
      return {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        categoria,
        valor: '12.50',
        data: '2026-12-17',
        descricao: 'Almoço',
      };
    });
    mocks.consultarDashboard
      .mockResolvedValueOnce(dashboardVazio)
      .mockResolvedValueOnce({
        periodo: { inicio: '2026-12-01', fimExclusivo: '2027-01-01' },
        total: '12.50',
        recentes: [
          {
            id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            categoria,
            valor: '12.50',
            data: '2026-12-17',
            descricao: 'Almoço',
          },
        ],
      });

    render(<App />);
    await screen.findByRole('option', { name: 'Alimentação' });

    await user.selectOptions(screen.getByLabelText('Categoria'), categoria.id);
    await user.type(screen.getByLabelText('Valor'), '12.50');
    await user.type(screen.getByLabelText(/Descrição/), 'Almoço');

    const botao = screen.getByRole('button', { name: 'Registrar despesa' });
    await user.click(botao);

    expect(botao).toBeDisabled();
    expect(botao).toHaveTextContent('Registrando…');
    fireEvent.click(botao);
    expect(mocks.registrarDespesa).toHaveBeenCalledTimes(1);

    concluirRegistro();

    expect(await screen.findByText('Despesa registrada. O resumo do mês foi atualizado.')).toBeInTheDocument();
    expect(await screen.findByLabelText('Total do mês: R$ 12,50')).toBeInTheDocument();
    expect(mocks.consultarDashboard).toHaveBeenCalledTimes(2);
    expect(mocks.registrarDespesa).toHaveBeenCalledWith(
      expect.objectContaining({
        categoriaId: categoria.id,
        valor: '12.50',
        descricao: 'Almoço',
      }),
    );
  });

  it('exibe o erro de validação e preserva o resumo anterior', async () => {
    const user = userEvent.setup();
    mocks.consultarDashboard.mockResolvedValueOnce({
      periodo: { inicio: '2026-12-01', fimExclusivo: '2027-01-01' },
      total: '99.00',
      recentes: [],
    });
    mocks.registrarDespesa.mockRejectedValueOnce(
      new ErroApi(422, 'O valor deve ter duas casas decimais.'),
    );

    render(<App />);
    await screen.findByRole('option', { name: 'Alimentação' });
    expect(screen.getByText('R$ 99,00')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Categoria'), categoria.id);
    await user.type(screen.getByLabelText('Valor'), '1.999');
    await user.click(screen.getByRole('button', { name: 'Registrar despesa' }));

    expect(await screen.findByText('O valor deve ter duas casas decimais.')).toBeInTheDocument();
    expect(screen.getByText('R$ 99,00')).toBeInTheDocument();
    expect(mocks.consultarDashboard).toHaveBeenCalledTimes(1);
  });

  it('confirma o POST mesmo se a atualização falhar e repete somente o dashboard', async () => {
    const user = userEvent.setup();
    mocks.consultarDashboard
      .mockResolvedValueOnce(dashboardVazio)
      .mockRejectedValueOnce(new ErroApi(503, 'Resumo temporariamente indisponível.'))
      .mockResolvedValueOnce({
        periodo: { inicio: '2026-12-01', fimExclusivo: '2027-01-01' },
        total: '12.50',
        recentes: [
          {
            id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            categoria,
            valor: '12.50',
            data: '2026-12-17',
            descricao: null,
          },
        ],
      });

    render(<App />);
    await screen.findByRole('option', { name: 'Alimentação' });
    await user.selectOptions(screen.getByLabelText('Categoria'), categoria.id);
    await user.type(screen.getByLabelText('Valor'), '12.50');
    await user.click(screen.getByRole('button', { name: 'Registrar despesa' }));

    expect(
      await screen.findByText('Despesa registrada, mas o resumo não pôde ser atualizado.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Valor')).toHaveValue('');
    expect(mocks.registrarDespesa).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Atualizar resumo' }));

    expect(await screen.findByLabelText('Total do mês: R$ 12,50')).toBeInTheDocument();
    expect(mocks.registrarDespesa).toHaveBeenCalledTimes(1);
    expect(mocks.consultarDashboard).toHaveBeenCalledTimes(3);
  });

  it('oferece nova tentativa quando a carga inicial falha', async () => {
    const user = userEvent.setup();
    mocks.listarCategorias
      .mockRejectedValueOnce(new ErroApi(503, 'Serviço temporariamente indisponível.'))
      .mockResolvedValueOnce([categoria]);

    render(<App />);

    expect(await screen.findByText('Serviço temporariamente indisponível.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByRole('option', { name: 'Alimentação' })).toBeInTheDocument();
  });
});
