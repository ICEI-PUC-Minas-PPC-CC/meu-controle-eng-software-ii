# Roteiro de demonstração da Sprint 5

Tempo estimado: 3 a 5 minutos.

## Preparação

1. Na raiz do repositório, executar `docker compose up --build`.
2. Aguardar os três serviços e abrir `http://localhost:5173`.
3. Para começar pelo estado vazio em uma demonstração local descartável, executar:

   ```bash
   docker compose exec db psql -U meucontrole -d meucontrole -c 'DELETE FROM despesas;'
   ```

4. Recarregar a página e confirmar total `R$ 0,00` e a mensagem de nenhuma despesa.

## Fluxo principal

1. Apresentar o formulário e explicar que as categorias vieram do backend.
2. Escolher `Alimentação`, informar `12.50`, manter a data atual e escrever `Almoço`.
3. Acionar **Registrar despesa** e mostrar o bloqueio momentâneo do botão.
4. Apontar a confirmação, o total `R$ 12,50` e a nova linha no extrato.
5. Explicar que o frontend fez novo `GET /api/dashboard`; ele não somou o valor localmente.

## Fluxo de validação

1. Informar `0.00` com uma categoria válida.
2. Enviar e mostrar a mensagem de valor inválido.
3. Confirmar que o total e a despesa anterior não mudaram.

## Arquitetura e evidências

1. Mostrar rapidamente `frontend/src/App.tsx`, `backend/src/application/despesa-service.ts` e `backend/src/infrastructure/repositories/despesa-repository-pg.ts` para ilustrar Frontend → Controller → Service → Repository.
2. Mostrar a [SPEC-003](../../.agents/spec/spec-003-recorte-mvp-sprint-5.md), a [execução de testes](evidencias/testes.md) e o [registro de uso de IA](implementacao-testes-e-ia.md).
3. Encerrar informando as limitações: identidade demo, sem autenticação e sem relatório por categoria.
