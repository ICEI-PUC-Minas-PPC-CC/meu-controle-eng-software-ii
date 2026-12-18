# Sprint 5 — implementação, testes e uso de IA

## Recorte entregue

O MVP implementa um fluxo completo: a pessoa abre a interface, registra uma despesa do usuário de demonstração, o backend valida e persiste em PostgreSQL e a interface consulta novamente o dashboard mensal. O recorte corresponde a H2.1 e H4.1, detalhadas na [SPEC-003](../../.agents/spec/spec-003-recorte-mvp-sprint-5.md).

A listagem de categorias padrão foi incluída como dependência do formulário. Autenticação, categorias personalizadas e relatório por categoria continuam fora do recorte; por isso, o middleware estabelece uma identidade demo no servidor e o cliente nunca fornece `usuarioId`.

## Arquitetura implementada

O monólito modular preserva a direção prevista nas specs:

```text
React → Controller Express → Service → domínio/porta Repository
                                           ↓
                                  adaptador PostgreSQL
```

- `frontend/`: formulário, feedback, estado vazio e extrato mensal responsivo;
- `backend/src/domain/`: dinheiro, datas, período e invariantes da despesa;
- `backend/src/application/`: casos de uso e interfaces de persistência;
- `backend/src/presentation/http/`: contratos REST e tradução segura de erros;
- `backend/src/infrastructure/`: migrações, relógio e Repositories PostgreSQL;
- `backend/src/composition/`: criação e injeção das dependências.

Dinheiro atravessa a API como string decimal, o domínio o representa em `bigint` e o banco armazena centavos em `BIGINT`. O mês e o dia civil usam `America/Sao_Paulo`. Uma FK composta reforça que categoria e despesa tenham o mesmo proprietário.

## Testes e revisão

O desenvolvimento usou ciclos RED → GREEN. Foram criados testes de domínio, Services com Repositories em memória, API Express, adaptadores com PostgreSQL real e interface React. O script `scripts/verificar_sprint5.sh` executa documentação, testes, typecheck, builds e, quando `TEST_DATABASE_URL` está definida, a integração real. A URL é aceita somente quando o nome do banco termina em `_test`; o Compose fornece `meucontrole_test` na porta 5433, separado do banco persistente da demonstração.

A revisão de aderência conferiu:

- Controller não recebe `usuarioId` controlável pelo cliente;
- regras monetárias e temporais permanecem no domínio;
- Service busca categoria pelo proprietário antes de salvar;
- respostas `500` não expõem SQL, stack ou mensagem interna;
- frontend não calcula o total: ele refaz `GET /api/dashboard` após o `201`;
- falha de registro preserva o resumo já confirmado.
- se o registro for confirmado e somente a recarga falhar, o formulário é limpo e a interface oferece repetir apenas o dashboard, evitando duplicidade.

Resultados e ambiente estão em [evidência de testes](evidencias/testes.md) e [evidência da API](evidencias/api.md).

## Registro do uso de IA

**Ferramenta:** Codex, usada como apoio para revisar as specs, planejar a fatia vertical, gerar testes e código inicial, executar verificações e preparar a documentação. As decisões foram limitadas pelas SPEC-000, SPEC-001, SPEC-002 e pela [spec-003-recorte-mvp-sprint-5.md](../../.agents/spec/spec-003-recorte-mvp-sprint-5.md).

Um exemplo de teste criado com apoio da IA foi o cenário monetário negativo:

```ts
it.each(['0.00', '-0.01', '1.999'])(
  'rejeita %s sem persistir uma despesa',
  async (valor) => {
    await expect(service.registrar(ANA, { valor, categoriaId: ALIMENTACAO }))
      .rejects.toMatchObject({ codigo: 'VALOR_INVALIDO' });
    expect(estado.despesas).toHaveLength(0);
  },
);
```

A sugestão foi revisada e adaptada para usar relógio fixo, categoria do proprietário, data civil explícita e verificação de ausência de persistência. O teste foi observado falhando antes da implementação (RED). Em seguida, a conversão inicialmente tentadora com `Number` foi descartada: `Dinheiro` passou a validar a string por formato e construir centavos com `BigInt`. O mesmo teste passou depois da correção (GREEN).

Outro ajuste de revisão ocorreu no contrato do frontend: o primeiro rascunho de teste nomeava a lista como `despesasRecentes` e o período como string. Antes de implementar o componente, o teste foi corrigido para consumir o contrato real do backend, `recentes` e `{ inicio, fimExclusivo }`. Assim, a IA não introduziu uma segunda API incompatível.

Todo trecho sugerido foi incorporado somente depois de leitura, execução dos testes e verificação de aderência às regras. A IA apoiou o trabalho; a responsabilidade pelas decisões e pela entrega permanece com o autor do projeto.

## Limitações conhecidas

O ambiente usa uma conta demo fixa e HTTP local. Não há autenticação, autorização de sessão, relatório por categoria ou configuração de produção. Os RNFs de latência, usabilidade, disponibilidade, compatibilidade entre navegadores e capacidade não foram certificados; o layout foi apenas exercitado localmente nos tamanhos registrados na evidência.
