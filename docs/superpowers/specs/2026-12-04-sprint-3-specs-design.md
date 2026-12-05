# Design da documentação da Sprint 3 em specs

## Intenção

Transformar a modelagem de domínio e a arquitetura já documentadas na Sprint 3 em especificações estruturadas, rastreáveis e suficientes para orientar as próximas etapas do MeuControle.

## Objetivos

- Organizar as especificações no destino obrigatório `.agents/spec/`.
- Separar visão geral, modelagem do domínio e arquitetura em arquivos com responsabilidade clara.
- Cobrir explicitamente os oito itens exigidos pela atividade.
- Preservar histórias H1.1–H5.1, regras RN01–RN13, decisões e limites existentes.
- Manter links locais, diagramas e verificação documental consistentes.

## Fora do escopo e antiobjetivos

- Não implementar frontend, backend, banco de dados ou testes executáveis.
- Não criar regras de negócio, contratos REST ou garantias de qualidade além da baseline aprovada.
- Não manter cópias concorrentes em `agents/` e `.agents/`.
- Não declarar que o MVP ou seus testes já foram executados.

## Restrições

- Formato Markdown.
- Nomes em kebab-case.
- Destino das specs: `.agents/spec/`.
- Diagramas Mermaid devem ser incluídos ou referenciados a partir das fontes da Sprint 3.
- A documentação deve continuar validável por `python3 scripts/verificar_documentacao.py`.

## Abordagens consideradas

1. **Migrar toda a estrutura `agents/` para `.agents/` e organizar três specs.** Mantém uma única fonte de verdade, satisfaz o caminho obrigatório e conserva a organização de domínio, skills e guardrails. Esta é a abordagem aprovada.
2. **Duplicar `agents/` em `.agents/`.** Reduz alterações imediatas, mas cria cópias divergentes e ambiguidade sobre a fonte oficial; rejeitada.
3. **Mover somente `agents/spec/`.** Cumpre literalmente o destino das specs, porém separa documentos intimamente relacionados e complica links relativos; rejeitada.

## Estrutura aprovada

- `.agents/spec/spec-000-visao-geral-sistema.md`: contexto, escopo e rastreabilidade geral.
- `.agents/spec/spec-001-modelagem-dominio.md`: conceitos, entidades, objetos de valor, regras, serviços, repositórios, revisão da Sprint 2, decisões e diagrama de domínio.
- `.agents/spec/spec-002-arquitetura-meu-controle.md`: estilo arquitetural, componentes, responsabilidades, REST, comunicação, segurança, persistência, decisões e diagramas de arquitetura.
- `.agents/documentos-dominio/`, `.agents/skill/` e `.agents/guardrails/`: migração sem duplicação da estrutura de apoio existente.

## Verificação

- Conferir a presença dos três arquivos em `.agents/spec/`.
- Conferir cobertura textual dos oito itens da atividade.
- Conferir H1.1–H5.1 e RN01–RN13.
- Validar links locais e sincronização dos quatro diagramas.
- Confirmar que `agents/` não permanece como segunda fonte.

