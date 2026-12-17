# Continuidade entre requisitos, modelos e implementação

Baseline documental das Sprints 1 a 3 e estado real do recorte executável da Sprint 5. Cada história conserva seu identificador nos critérios, no código e nas evidências. A coluna final distingue explicitamente o que foi implementado do que segue pendente.

| História / necessidade | Sprint 1: classes e responsabilidade | Sprint 2: relacionamento | Sprint 3: regras / componente | Sprint 4: especificar | Sprint 5: implementar e verificar |
| --- | --- | --- | --- | --- | --- |
| H1.1 — Criar conta | Usuario, AutenticacaoService e Categoria | Usuario 1:N Categoria | RN01, RN07; cadastro e transação local | Campos, erros, política de senha e categorias iniciais | Não implementada; o seed local não equivale a cadastro. |
| H1.2 — Login | Usuario, Sessao e AutenticacaoService | Usuario 1:N Sessao | RN02, RN11; middleware e autenticação | Cookie, validade, logout, credenciais incorretas e CSRF | Não implementada; middleware demo injeta identidade somente no servidor. |
| H1.3 — Recuperar acesso | RecuperacaoSenha e ServicoEmail | Usuario 1:N RecuperacaoSenha; dependência de e-mail | RN11, RN12; autenticação, hash e SMTP | Solicitação, link, nova senha, falhas e mensagens genéricas | Não implementada. |
| H2.1 — Registrar despesa | Despesa, Categoria e Dinheiro | Usuario 1:N Despesa; Categoria 1:N Despesa; composição de Dinheiro | RN02–RN05, RN13; DespesaService e repositories | Formulário curto, data sugerida, formato monetário, limites e erros | **Implementada:** React, `DespesaService`, API e PostgreSQL; CT-005–CT-008 aprovados. |
| H3.1 — Criar categorias | Categoria e Usuario | Usuario 1:N Categoria | RN02, RN06, RN07; CategoriaService | Nome, normalização, lista e conflitos | Parcial: categorias padrão são listadas; criação personalizada não implementada. |
| H4.1 — Dashboard | Dashboard, Despesa e Periodo | Dependência de consulta, sem propriedade das despesas | RN08, RN10, RN13; ConsultaFinanceiraService | Total, dez recentes, desempate, estado vazio e atualização | **Implementada:** total mensal e até dez recentes; CT-011 e parte H4.1 de CT-012 aprovadas. |
| H5.1 — Relatório gráfico | RelatorioPorCategoria, Categoria e Despesa | Dependências de agregação por categoria | RN09, RN10, RN13; consulta e ResumoFinanceiro | Gráfico, detalhes paginados, percentual e estado vazio | Não implementada; CT-013 e parte H5.1 de CT-012 não executadas. |

## Rastreabilidade não funcional

| Requisito | Decisão de arquitetura | Evidência exigida na versão funcional |
| --- | --- | --- |
| RNF01 — Latência | Índices, agregação no banco e consulta paginada. | Medições de registro < 2 s e dashboard < 3 s no cenário documentado. |
| RNF02 — Usabilidade | Registro com valor/categoria e data sugerida. | Tarefa com novo usuário, sem tutorial, primeiro registro < 60 s. |
| RNF03 — Segurança | Hash adaptativo, HTTPS, sessão protegida, isolamento e tokens descartáveis. | Inspeção de persistência/configuração e testes negativos de autenticação/propriedade. |
| RNF04 — Disponibilidade | Monitoramento e backup com restauração. | Janela de observação, registros de operação e percentual medido, excluindo manutenção declarada. |
| RNF05 — Compatibilidade | Interface web responsiva. | Fluxos principais em Chrome, Firefox e Safari, com versões registradas. |
| RNF06 — Crescimento | Persistência relacional e backend sem sessão dependente de memória local. | Ensaio com definição de “10.000 usuários ativos”, concorrência e infraestrutura; sem garantia antecipada. |

## Procedimento de mudança

1. Identificar história ou RNF afetado e justificar a mudança no [registro de decisões](decisoes.md).
2. Atualizar as responsabilidades da Sprint 1, as relações da Sprint 2 e as regras/arquitetura da Sprint 3 que mudaram.
3. Propagar o contrato e os critérios à Sprint 4 antes de desenvolver o trecho correspondente da Sprint 5.
4. Registrar localização do código e evidências reais nesta matriz. Resultados da Sprint 5 apontam para a [SPEC-003](../.agents/spec/spec-003-recorte-mvp-sprint-5.md) e para as [evidências executadas](sprint-5/evidencias/testes.md); itens sem execução permanecem explícitos.
