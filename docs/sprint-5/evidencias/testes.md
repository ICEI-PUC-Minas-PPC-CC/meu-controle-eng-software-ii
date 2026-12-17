# Evidência de execução dos testes — Sprint 5

## Identificação

- Data e hora: 17/12/2026, 19:11 BRT.
- Código testado: commit `e6c0d66`; a documentação que contém este registro ainda estava na árvore de entrega.
- Ambiente: Linux, Node.js `v22.23.4`, npm `10.9.9`, Docker Engine `29.10.0`, Compose `5.7.2` e PostgreSQL `18-alpine`.
- Executor: Codex, com resultados revisados antes da incorporação.

## Comando reproduzido

```bash
TEST_DATABASE_URL=postgres://meucontrole:meucontrole@localhost:5432/meucontrole \
  ./scripts/verificar_sprint5.sh
```

O PostgreSQL já estava saudável em `localhost:5432`. O script executou a integração em etapa isolada para que a suíte rápida não dependesse do banco.

## Resultado observado

| Etapa | Resultado |
| --- | --- |
| Integridade documental | OK: 22 documentos, 3 specs da Sprint 3, SPEC-003, 7 histórias, 13 regras e 13 casos documentados. |
| Backend sem banco | 6 arquivos aprovados, 1 ignorado; 32 testes aprovados e 2 de integração ignorados intencionalmente. |
| Frontend React | 1 arquivo e 4 testes aprovados. |
| TypeScript | `typecheck` do backend e frontend concluído sem erros. |
| Build backend | `tsc -p tsconfig.json` concluído. |
| Build frontend | 19 módulos; HTML 0,55 kB, CSS 8,23 kB e JS 226,27 kB antes de gzip. |
| PostgreSQL real | 1 arquivo e 2 testes aprovados; migrações, `0.01`, dashboard e FK composta verificados. |

Somando as etapas sem contar testes ignorados, **38 testes foram aprovados**. O processo terminou com a mensagem `Sprint 5 verificada com sucesso.` e código de saída zero.

## Cobertura relacionada aos casos documentados

| Caso | Evidência automatizada observada |
| --- | --- |
| CT-005 | `0.01` virou `1n`, foi persistido no PostgreSQL e apareceu como `0.01` no dashboard. |
| CT-006 | `0.00`, `-0.01` e `1.999` falharam sem persistência; a interface manteve o resumo após `422`. |
| CT-007 | categoria alheia virou `404`; a FK composta recusou a associação cruzada no banco. |
| CT-008 | data passada/255 caracteres aceitos; data futura, data inexistente e 256 caracteres recusados; virada de São Paulo validada. |
| CT-011 | doze despesas do mês totalizaram `12.00`, a despesa de outubro foi excluída e somente dez recentes foram devolvidas. |
| CT-012 | dashboard vazio retornou `0.00`/`[]` e foi apresentado pela interface; a parte de relatório não foi executada. |

## Saída resumida

```text
Backend:   Test Files 6 passed | 1 skipped; Tests 32 passed | 2 skipped
Frontend:  Test Files 1 passed; Tests 4 passed
Postgres:  Test Files 1 passed; Tests 2 passed
Typecheck: backend e frontend sem erros
Build:     backend e frontend concluídos
Status:    Sprint 5 verificada com sucesso.
```
