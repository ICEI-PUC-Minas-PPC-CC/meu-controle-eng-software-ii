#!/usr/bin/env python3
"""Verifica integridade local da documentação, sem dependências externas."""

from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
DOCUMENTOS = [ROOT / 'README.md', ROOT / 'GLOSSARY.md', *sorted((ROOT / 'docs').rglob('*.md'))]
BASE_AGENTS = ROOT / '.agents'
DOCUMENTOS.extend(sorted(BASE_AGENTS.rglob('*.md')))
SPECS = {
    'visao': BASE_AGENTS / 'spec' / 'spec-000-visao-geral-sistema.md',
    'dominio': BASE_AGENTS / 'spec' / 'spec-001-modelagem-dominio.md',
    'arquitetura': BASE_AGENTS / 'spec' / 'spec-002-arquitetura-meu-controle.md',
    'mvp': BASE_AGENTS / 'spec' / 'spec-003-recorte-mvp-sprint-5.md',
}
DIAGRAMAS = {
    'classes.mmd': ('docs/sprint-2/modelagem-classes.md',),
    'dominio.mmd': (
        'docs/sprint-3/modelagem-dominio.md',
        '.agents/spec/spec-001-modelagem-dominio.md',
    ),
    'arquitetura.mmd': (
        'docs/sprint-3/arquitetura.md',
        '.agents/spec/spec-002-arquitetura-meu-controle.md',
    ),
    'registro-despesa.mmd': (
        'docs/sprint-3/arquitetura.md',
        '.agents/spec/spec-002-arquitetura-meu-controle.md',
    ),
}
ERROS = []

ARTEFATOS_SPRINT_5 = (
    ROOT / 'docs' / 'sprint-5' / 'implementacao-testes-e-ia.md',
    ROOT / 'docs' / 'sprint-5' / 'evidencias' / 'testes.md',
    ROOT / 'docs' / 'sprint-5' / 'evidencias' / 'api.md',
    ROOT / 'docs' / 'sprint-5' / 'roteiro-demonstracao.md',
)

if (ROOT / 'agents').exists():
    ERROS.append('Estrutura duplicada: use somente .agents/ na raiz')

for caminho in (
    'documentos-dominio/dominio-problema.md',
    'spec/spec-000-visao-geral-sistema.md',
    'spec/spec-001-modelagem-dominio.md',
    'spec/spec-002-arquitetura-meu-controle.md',
    'spec/spec-003-recorte-mvp-sprint-5.md',
    'skill/leia-me.txt',
    'guardrails/leia-me.txt',
):
    arquivo = BASE_AGENTS / caminho
    if not arquivo.is_file() or not arquivo.read_text(encoding='utf-8').strip():
        ERROS.append(f'Arquivo DDD/SDD ausente ou vazio: {caminho}')

for arquivo in ARTEFATOS_SPRINT_5:
    if not arquivo.is_file() or not arquivo.read_text(encoding='utf-8').strip():
        ERROS.append(
            f'Artefato da Sprint 5 ausente ou vazio: {arquivo.relative_to(ROOT)}'
        )

for arquivo in BASE_AGENTS.rglob('*'):
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+)?', arquivo.name):
        ERROS.append(f'Nome fora do padrão kebab-case: {arquivo.name}')

conteudo_specs = {
    nome: arquivo.read_text(encoding='utf-8') if arquivo.is_file() else ''
    for nome, arquivo in SPECS.items()
}

# Cada grupo representa um dos oito itens obrigatórios do enunciado da Sprint 3.
COBERTURA_SPRINT_3 = (
    (
        '1. domínio e principais conceitos',
        ('dominio', '## 1. Identificação e finalidade'),
        ('dominio', '## 2. Linguagem e principais conceitos'),
    ),
    (
        '2. entidades, objetos de valor e regras de negócio',
        ('dominio', '## 4. Entidades e raízes de agregado'),
        ('dominio', '## 5. Objetos de valor e modelos de leitura'),
        ('dominio', '## 8. Regras de negócio e invariantes'),
    ),
    (
        '3. serviços de domínio e repositórios',
        ('dominio', '## 6. Serviços de domínio e de aplicação'),
        ('dominio', '## 7. Contratos de repositórios'),
    ),
    (
        '4. revisão da modelagem da Sprint 2',
        ('dominio', '## 10. Revisão da modelagem da Sprint 2'),
    ),
    (
        '5. arquitetura e responsabilidades dos componentes',
        ('arquitetura', '## 3. Componentes, camadas e comunicação'),
        ('arquitetura', '| Controller |'),
        ('arquitetura', '| AutenticacaoService |'),
        ('arquitetura', '| Repositories |'),
    ),
    (
        '6. comunicação REST entre componentes',
        ('arquitetura', '## 4. Contratos REST da baseline'),
        ('arquitetura', 'POST /api/'),
        ('arquitetura', 'GET /api/'),
    ),
    (
        '7. justificativas de modelagem e arquitetura',
        ('dominio', '## 11. Decisões e justificativas de modelagem'),
        ('arquitetura', '## 2. Estilo arquitetural, stack e justificativas'),
    ),
    (
        '8. diagramas de domínio e arquitetura',
        ('dominio', '## 12. Diagrama de domínio'),
        ('arquitetura', '## 9. Diagramas, rastreabilidade e decisões pendentes'),
        ('arquitetura', '../../docs/diagramas/arquitetura.mmd'),
        ('arquitetura', '../../docs/diagramas/registro-despesa.mmd'),
    ),
)
for cobertura in COBERTURA_SPRINT_3:
    titulo, *evidencias = cobertura
    ausentes = [token for spec, token in evidencias if token not in conteudo_specs[spec]]
    if ausentes:
        ERROS.append(f'Cobertura ausente na Sprint 3 — {titulo}: {", ".join(ausentes)}')

COBERTURA_SPRINT_5 = (
    ('recorte H2.1/H4.1', 'H2.1', 'H4.1', 'Fora do recorte'),
    ('arquitetura executável', 'Controller', 'Service', 'Repository', 'PostgreSQL'),
    ('contratos HTTP', 'GET /api/categorias', 'POST /api/despesas', 'GET /api/dashboard'),
    ('regras implementadas', 'RN02', 'RN03', 'RN04', 'RN05', 'RN08', 'RN10', 'RN13'),
    ('rastreabilidade', 'CT-005', 'CT-006', 'CT-007', 'CT-008', 'CT-011', 'CT-012'),
    ('limitações', 'usuário de demonstração', 'não implementad'),
)
for titulo, *tokens in COBERTURA_SPRINT_5:
    ausentes = [token for token in tokens if token.lower() not in conteudo_specs['mvp'].lower()]
    if ausentes:
        ERROS.append(
            f'Cobertura ausente na SPEC-003 — {titulo}: {", ".join(ausentes)}'
        )

for historia in ('H1.1', 'H1.2', 'H1.3', 'H2.1', 'H3.1', 'H4.1', 'H5.1'):
    for spec in ('visao', 'dominio'):
        if historia not in conteudo_specs[spec]:
            ERROS.append(f'História ausente na SPEC de {spec}: {historia}')

for numero in range(1, 14):
    regra = f'RN{numero:02d}'
    if not re.search(rf'\b{regra}\b', conteudo_specs['dominio']):
        ERROS.append(f'Regra ausente na SPEC de domínio: {regra}')

for documento in DOCUMENTOS:
    if not documento.is_file():
        ERROS.append(f'Documento ausente: {documento.relative_to(ROOT)}')
        continue
    conteudo = documento.read_text(encoding='utf-8')
    for link in re.findall(r'\[[^\]]*\]\(([^)]+)\)', conteudo):
        if re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', link) or link.startswith('#'):
            continue
        destino = link.split('#', 1)[0]
        if not (documento.parent / destino).is_file():
            ERROS.append(f'Link quebrado em {documento.relative_to(ROOT)}: {link}')
    if '<!-- diagrama:' in conteudo:
        ERROS.append(f'Diagrama ainda não inserido em {documento.relative_to(ROOT)}')

for nome, destinos in DIAGRAMAS.items():
    fonte = ROOT / 'docs' / 'diagramas' / nome
    if not fonte.is_file():
        ERROS.append(f'Fonte ou documento ausente: {nome}')
        continue
    fonte_mermaid = fonte.read_text(encoding='utf-8').strip()
    for destino in destinos:
        documento = ROOT / destino
        if not documento.is_file():
            ERROS.append(f'Fonte ou documento ausente: {nome} -> {destino}')
            continue
        blocos = re.findall(
            r'```mermaid\n(.*?)\n```',
            documento.read_text(encoding='utf-8'),
            re.S,
        )
        if fonte_mermaid not in [bloco.strip() for bloco in blocos]:
            ERROS.append(f'Diagrama divergente: {nome} -> {destino}')

matriz = (ROOT / 'docs' / 'rastreabilidade.md').read_text(encoding='utf-8')
analise = (ROOT / 'docs' / 'sprint-1' / 'analise-requisitos.md').read_text(encoding='utf-8')
for historia in ('H1.1', 'H1.2', 'H1.3', 'H2.1', 'H3.1', 'H4.1', 'H5.1'):
    for nome, conteudo in [('matriz', matriz), ('análise', analise)]:
        if not re.search(r'\| ' + re.escape(historia) + r'(?: |\s*\|)', conteudo):
            ERROS.append(f'História ausente na {nome}: {historia}')

arquivo_casos = ROOT / 'docs' / 'testes' / 'casos-de-teste.md'
conteudo_casos = arquivo_casos.read_text(encoding='utf-8') if arquivo_casos.is_file() else ''
blocos_casos = re.findall(
    r'^### (CT-\d{3}) — .*?(?=^### CT-\d{3} — |^## 6\.|\Z)',
    conteudo_casos,
    re.M | re.S,
)
if len(blocos_casos) < 8:
    ERROS.append(f'Quantidade insuficiente de casos de teste: {len(blocos_casos)}')
if len(blocos_casos) != len(set(blocos_casos)):
    ERROS.append('Identificador de caso de teste duplicado')
for campo in (
    '**Requisito relacionado:**',
    '**Prioridade:**',
    '**Tipo:**',
    '**Pré-condições:**',
    '**Dados de entrada:**',
    '**Passos:**',
    '**Resultado esperado:**',
):
    quantidade = conteudo_casos.count(campo)
    if quantidade < len(blocos_casos):
        ERROS.append(
            f'Campo obrigatório ausente em caso de teste: {campo} '
            f'({quantidade}/{len(blocos_casos)})'
        )

for identificador in ('CT-005', 'CT-006', 'CT-007', 'CT-008', 'CT-011', 'CT-012'):
    correspondencia = re.search(
        rf'^### {re.escape(identificador)} — .*?(?=^### CT-\d{{3}} — |^## 6\.|\Z)',
        conteudo_casos,
        re.M | re.S,
    )
    if correspondencia is None or '**Status:** Aprovado' not in correspondencia.group(0):
        ERROS.append(f'Caso executado sem status Aprovado: {identificador}')

tokens_readme = (
    'docker compose up --build',
    'http://localhost:5173',
    './scripts/verificar_sprint5.sh',
    'Sprint 5',
)
conteudo_readme = (ROOT / 'README.md').read_text(encoding='utf-8')
for token in tokens_readme:
    if token not in conteudo_readme:
        ERROS.append(f'Instrução da Sprint 5 ausente no README: {token}')

if (ROOT / 'docs' / 'sprint-5' / 'implementacao-testes-e-ia.md').is_file():
    implementacao = (
        ROOT / 'docs' / 'sprint-5' / 'implementacao-testes-e-ia.md'
    ).read_text(encoding='utf-8')
    for token in ('Codex', 'RED', 'GREEN', 'spec-003-recorte-mvp-sprint-5.md'):
        if token not in implementacao:
            ERROS.append(f'Registro de IA incompleto: {token}')

if ERROS:
    print('\n'.join(ERROS), file=sys.stderr)
    sys.exit(1)
print(
    f'OK: {len(DOCUMENTOS)} documentos, 3 specs da Sprint 3 com 8 itens e SPEC-003 da Sprint 5, '
    f'links locais, 4 fontes Mermaid em 7 incorporações, 7 histórias, 13 regras de negócio '
    f'e {len(blocos_casos)} casos de teste documentados.'
)
