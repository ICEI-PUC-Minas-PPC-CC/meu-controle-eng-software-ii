# Evidência do fluxo REST e da interface — Sprint 5

## Ambiente observado

Em 17/12/2026, às 19:11 BRT, `docker compose ps` mostrou `db`, `backend` e `frontend` em execução; o PostgreSQL estava saudável. Todas as chamadas abaixo passaram por `http://localhost:5173/api`, comprovando também o proxy Nginx → Express. Nenhuma requisição enviou `usuarioId`.

O teste de integração deixou uma despesa conhecida de `0.01` no banco. Por isso, o dashboard inicial desta evidência começou em `0.01`.

## 1. Categorias e estado inicial

```http
GET /api/categorias

HTTP/1.1 200 OK
{"categorias":[
  {"id":"22222222-2222-4222-8222-222222222222","nome":"Alimentação"},
  {"id":"44444444-4444-4444-8444-444444444444","nome":"Lazer"},
  {"id":"33333333-3333-4333-8333-333333333333","nome":"Transporte"}
]}
```

```http
GET /api/dashboard

HTTP/1.1 200 OK
{"periodo":{"inicio":"2026-12-01","fimExclusivo":"2027-01-01"},
 "total":"0.01",
 "recentes":[{"id":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","valor":"0.01"}]}
```

## 2. Criação válida e atualização

```http
POST /api/despesas
Content-Type: application/json

{"valor":"0.01",
 "categoriaId":"22222222-2222-4222-8222-222222222222",
 "data":"2026-12-17",
 "descricao":"Evidência Sprint 5"}
```

Resultado observado:

```http
HTTP/1.1 201 Created
Location: /api/despesas/63936273-668d-404e-aec7-a2ab929b325e

{"id":"63936273-668d-404e-aec7-a2ab929b325e",
 "valor":"0.01",
 "data":"2026-12-17",
 "descricao":"Evidência Sprint 5",
 "categoria":{"id":"22222222-2222-4222-8222-222222222222","nome":"Alimentação"}}
```

O novo `GET /api/dashboard` retornou `200`, total `0.02` e os dois registros de `0.01`. Isso confirma persistência e soma exata.

## 3. Tentativa inválida

```http
POST /api/despesas
Content-Type: application/json

{"valor":"0.00",
 "categoriaId":"22222222-2222-4222-8222-222222222222",
 "data":"2026-12-17"}
```

```http
HTTP/1.1 422 Unprocessable Entity

{"erro":{"codigo":"VALOR_INVALIDO","mensagem":"Informe um valor maior que zero."}}
```

Uma consulta posterior manteve o total `0.02` e os mesmos dois registros. A tentativa inválida não alterou o estado confirmado.

## 4. Inspeção da interface

A interface foi renderizada no Google Chrome `159.0.8154.107` depois do fluxo REST:

- desktop em `1440 × 1100`: formulário e extrato lado a lado, total `R$ 0,02`, duas linhas e sem corte horizontal;
- viewport móvel em `390 × 844`: cabeçalho, título e formulário passaram para uma coluna, sem sobreposição ou rolagem horizontal visível;
- campos possuem labels, foco visível, estados de carregamento/erro e contraste legível;
- o teste automatizado confirmou bloqueio do botão durante envio, uma única criação e recarga do dashboard.

### Captura desktop

![Interface desktop mostrando formulário, total e extrato](interface-desktop.png)

### Captura móvel

![Interface móvel responsiva em uma coluna](interface-mobile.png)

As capturas são evidência local reproduzível, não substituem o vídeo ou a demonstração em aula solicitada na atividade. O [roteiro](../roteiro-demonstracao.md) descreve essa apresentação.
