#!/usr/bin/env python3
"""Verifica integridade local da documentação, sem dependências externas."""

from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
DOCUMENTOS = [ROOT / 'README.md', ROOT / 'GLOSSARY.md', *sorted((ROOT / 'docs').rglob('*.md'))]
BASE_AGENTS = ROOT / '.agents'
if not (BASE_AGENTS / 'documentos-dominio' / 'dominio-problema.md').is_file():
    BASE_AGENTS = ROOT / 'agents'
if not (BASE_AGENTS / 'documentos-dominio' / 'dominio-problema.md').is_file():
    BASE_AGENTS = ROOT / 'entrega-ddd-sdd' / '.agents'
DOCUMENTOS.extend(sorted(BASE_AGENTS.rglob('*.md')))
DIAGRAMAS = {
    'classes.mmd': 'docs/sprint-2/modelagem-classes.md',
    'dominio.mmd': 'docs/sprint-3/modelagem-dominio.md',
    'arquitetura.mmd': 'docs/sprint-3/arquitetura.md',
    'registro-despesa.mmd': 'docs/sprint-3/arquitetura.md',
}
ERROS = []

for caminho in (
    'documentos-dominio/dominio-problema.md',
    'spec/spec-000-visao-geral-sistema.md',
    'spec/spec-001-arquitetura-meu-controle.md',
    'skill/leia-me.txt',
    'guardrails/leia-me.txt',
):
    arquivo = BASE_AGENTS / caminho
    if not arquivo.is_file() or not arquivo.read_text(encoding='utf-8').strip():
        ERROS.append(f'Arquivo DDD/SDD ausente ou vazio: {caminho}')

for arquivo in BASE_AGENTS.rglob('*'):
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+)?', arquivo.name):
        ERROS.append(f'Nome fora do padrão kebab-case: {arquivo.name}')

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

for nome, destino in DIAGRAMAS.items():
    fonte = ROOT / 'docs' / 'diagramas' / nome
    documento = ROOT / destino
    if not fonte.is_file() or not documento.is_file():
        ERROS.append(f'Fonte ou documento ausente: {nome}')
        continue
    blocos = re.findall(r'```mermaid\n(.*?)\n```', documento.read_text(encoding='utf-8'), re.S)
    if fonte.read_text(encoding='utf-8').strip() not in [bloco.strip() for bloco in blocos]:
        ERROS.append(f'Diagrama divergente do documento: {nome}')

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

if ERROS:
    print('\n'.join(ERROS), file=sys.stderr)
    sys.exit(1)
print(
    f'OK: {len(DOCUMENTOS)} documentos, links locais, 4 diagramas sincronizados, '
    f'7 histórias rastreadas e {len(blocos_casos)} casos de teste documentados.'
)
