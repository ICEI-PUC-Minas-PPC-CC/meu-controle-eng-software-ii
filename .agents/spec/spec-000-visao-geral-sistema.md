# SPEC-000 — Visão geral do sistema

## Identificação

- Sistema: MeuControle — finanças pessoais.
- Autor: Lucas Sampaio; projeto individual.
- Disciplina: Engenharia de Software II — PUC Minas.
- Estado: baseline completa; recorte executável da Sprint 5 implementa H2.1 e H4.1 para um usuário de demonstração.
- Referência de negócio: [domínio do problema](../documentos-dominio/dominio-problema.md).

## Problema e proposta de valor

Pessoas esquecem pequenos gastos e encontram dificuldade em manter ferramentas complexas de controle financeiro. O MeuControle oferece registro manual rápido e uma visão clara dos gastos do mês por categoria. O foco é facilitar a organização cotidiana de jovens profissionais e freelancers.

## Escopo funcional e rastreabilidade

| História | Funcionalidade do MVP | Resultado esperado | Regras |
| --- | --- | --- | --- |
| H1.1 | Criar conta com nome, e-mail e senha. | Conta única e categorias iniciais disponíveis. | RN01, RN07 |
| H1.2 | Entrar e sair da conta. | Sessão temporária protege os dados próprios. | RN02, RN11 |
| H1.3 | Recuperar senha por e-mail. | Token válido e de uso único permite nova senha e invalida acessos anteriores. | RN11, RN12 |
| H2.1 | Registrar despesa. | Valor e categoria obrigatórios, data sugerida, descrição opcional e resumo atualizado após salvar. | RN02–RN05, RN13 |
| H3.1 | Listar e criar categorias próprias. | Classificações disponíveis sem duplicar nome normalizado na mesma conta. | RN02, RN06, RN07 |
| H4.1 | Consultar dashboard. | Total mensal e dez registros mais recentes do mês, com estado vazio. | RN08, RN10, RN13 |
| H5.1 | Consultar relatório por categoria. | Totais e gráfico consistentes com o dashboard; consulta aos registros de uma categoria. | RN09, RN10, RN13 |

As histórias completas e responsabilidades estão na [Sprint 1](../../docs/sprint-1/analise-requisitos.md). Os IDs de regras referem-se à [SPEC-001 — Modelagem do domínio](spec-001-modelagem-dominio.md); não estabelecem uma segunda numeração.

### Estado de implementação na Sprint 5

Somente H2.1 e H4.1 estão implementadas ponta a ponta, com a listagem das categorias padrão necessária ao formulário. H1.1–H1.3, a criação de categorias de H3.1 e H5.1 continuam especificadas, mas não implementadas. A [SPEC-003 — Recorte do MVP da Sprint 5](spec-003-recorte-mvp-sprint-5.md) define a identidade demo, os contratos efetivos, as regras verificadas e as limitações.

## Jornada principal

1. A pessoa cria a conta e recebe categorias iniciais.
2. Faz login e visualiza o resumo mensal, inicialmente vazio.
3. Abre o formulário, informa valor/categoria e confirma a data sugerida ou informa uma data passada.
4. O sistema valida, persiste e confirma a despesa.
5. O dashboard é consultado novamente e mostra o total atualizado.
6. A pessoa consulta a distribuição por categoria e os registros correspondentes.

Criar categoria personalizada e recuperar acesso são fluxos complementares. Falhas devem preservar os dados já confirmados e apresentar mensagens compreensíveis, sem revelar informações de outra conta.

## Fora do MVP

Edição e exclusão de despesas, filtros livres, comparação entre meses e metas são evoluções. Não estão previstos receitas, integração bancária, investimentos, anexos, cálculo de lucro/impostos, contabilidade empresarial ou aplicativo nativo.

## Requisitos de qualidade

| ID | Meta | Evidência futura |
| --- | --- | --- |
| RNF01 | Registro < 2 s; dashboard < 3 s. | Medição com ambiente, volume e concorrência definidos. |
| RNF02 | Primeiro registro < 60 s sem tutorial. | Tarefa de usabilidade com novo usuário. |
| RNF03 | Senhas em hash e tráfego HTTPS. | Verificação de configuração, persistência e fluxos de acesso. |
| RNF04 | Disponibilidade de 99%, fora de manutenção. | Monitoramento em janela de medição definida. |
| RNF05 | Compatibilidade com Chrome, Firefox e Safari recentes. | Fluxos de navegação executados nas versões registradas. |
| RNF06 | Permitir crescimento para 10.000 usuários ativos. | Definir atividade/concorrência e executar ensaio de capacidade. |

As metas não foram certificadas. A Sprint 5 comprova funcionalidade e correção do recorte, não desempenho, disponibilidade, capacidade ou compatibilidade ampla.

## Organização para DDD e SDD

- `documentos-dominio/dominio-problema.md` registra contexto, linguagem, objetivos e regras.
- Este arquivo define a visão geral e os limites do produto.
- [SPEC-001 — Modelagem do domínio](spec-001-modelagem-dominio.md) define entidades, objetos de valor, regras, serviços e repositórios.
- [SPEC-002 — Arquitetura do MeuControle](spec-002-arquitetura-meu-controle.md) define a organização técnica, as responsabilidades dos componentes e sua comunicação REST.
- [SPEC-003 — Recorte do MVP da Sprint 5](spec-003-recorte-mvp-sprint-5.md) registra a parte executável, sua rastreabilidade e as diferenças justificadas em relação à baseline.
- `skill` e `guardrails` ficam reservados para as próximas atividades, com arquivos de texto que permitem seu versionamento.

No desenvolvimento orientado por especificações, cada funcionalidade deverá ter contrato, validações, fluxos alternativos e critérios de aceite antes da implementação correspondente. A rastreabilidade seguirá história → regra → especificação → código → evidência. A existência desta estrutura ainda não significa que todas as especificações funcionais estejam concluídas.

## Critérios de continuidade

Antes de implementar uma funcionalidade, detalhar entradas/saídas, erros, invariantes, comportamento de interface e cenários verificáveis. Após implementar, registrar arquivos alterados e evidências na [matriz de continuidade](../../docs/rastreabilidade.md). Mudanças de escopo devem atualizar domínio, especificação e diagramas afetados.

A Sprint 5 fixou a stack e implementou o fluxo H2.1 → H4.1 em ambiente local. Hospedagem, autenticação, e-mail e os demais fluxos permanecem pendentes e não são implicitamente atendidos pelo usuário demo.
