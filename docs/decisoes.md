# Decisões da baseline e pendências

As decisões abaixo foram propostas nesta entrega a partir dos requisitos anteriores consolidados na Sprint 1. Registram uma direção de continuidade, sem inventar validação pelo professor, pelo autor ou por usuários. Alterações devem atualizar a documentação e a matriz de rastreabilidade antes do código correspondente.

| ID | Decisão | Motivo / consequência | Documento |
| --- | --- | --- | --- |
| D01 | Preservar H1.1–H5.1, incluindo recuperação de senha. | O backlog mais recente explicita sete histórias. | [Sprint 1](sprint-1/analise-requisitos.md) |
| D02 | Limitar consultas ao mês atual; adiar edição/exclusão, filtros livres, comparação e metas. | Resolver divergências preservando a priorização inicial. | [Sprint 1](sprint-1/analise-requisitos.md) |
| D03 | Categorias padrão são cópias por usuário; origem é atributo, sem herança. | Propriedade uniforme e ausência de subclasses com comportamento distinto. | [Classes](sprint-2/modelagem-classes.md) |
| D04 | Cada entidade é raiz própria, com referências por ID. | Registrar despesa sem carregar o histórico inteiro do usuário. | [Domínio](sprint-3/modelagem-dominio.md) |
| D05 | Dinheiro em centavos BRL e período com fim exclusivo. | Evitar imprecisão de soma e sobreposição entre meses. | [Domínio](sprint-3/modelagem-dominio.md) |
| D06 | Dashboard/relatório são modelos de leitura, sem totais persistidos. | Evitar fontes divergentes para o mesmo total. | [Domínio](sprint-3/modelagem-dominio.md) |
| D07 | Monólito modular, API REST, React/TypeScript, Node/Express e PostgreSQL. | Escopo pequeno, transações locais e separação de responsabilidades. | [Arquitetura](sprint-3/arquitetura.md) |
| D08 | Sessão opaca em cookie; recuperação com token de uso único. | Revogação verificável no servidor e recuperação com validade limitada. | [Arquitetura](sprint-3/arquitetura.md) |
| D09 | Documentação Markdown com Mermaid. | Revisão por diff e visualização no GitHub sem editor proprietário. | [README](../README.md) |

## Pendências para Sprint 4

- Obter o enunciado específico e detalhar contratos por funcionalidade, fluxos alternativos, critérios de aceite e protótipos.
- Revisar a baseline do projeto, especialmente recorte mensal, descrição opcional, data não futura, durações de tokens e categorias padrão. Uma mudança não exige recomeçar o projeto, mas precisa propagar-se às etapas seguintes.
- Fixar versões das dependências, migrações, contratos de paginação/erros, custo de hash, política de tentativas e mecanismo CSRF.
- Definir infraestrutura, serviço de e-mail, política de backup e cenários mensuráveis de RNF01–RNF06.

## Pendências para Sprint 5

- Obter o enunciado, implementar conforme a especificação da Sprint 4 e registrar migrações, configuração de ambiente e instruções de execução.
- Executar cenários de domínio, integração, navegação e qualidade com evidências e limitações reais. Nenhum resultado futuro deve ser declarado aprovado nesta entrega.

## Repositório e entrega

O destino do projeto é o repositório [meu-controle-eng-software-ii](https://github.com/ICEI-PUC-Minas-PPC-CC/meu-controle-eng-software-ii). A entrega no Canvas deverá utilizar o ZIP baixado da versão publicada no GitHub.
