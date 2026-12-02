# API do relógio

API REST em Node.js e Express que retorna data e hora atuais, formatadas para o fuso `America/Sao_Paulo`.

## Executar localmente

Requer Node.js 20 ou superior.

```bash
npm install
npm run dev
```

O endpoint principal fica em `http://localhost:4320/`; as rotas `GET /data-hora` (compatível com o frontend) e `GET /health` informam se o serviço está disponível. Para executar os testes automatizados:

```bash
npm test
```

## Resposta de `GET /data-hora`

```json
{
  "dataHora": "2026-01-31T12:34:56.789Z",
  "data": "31/01/2026",
  "hora": "09:34:56",
  "fusoHorario": "America/Sao_Paulo"
}
```

O campo `dataHora` é um timestamp ISO 8601 em UTC; `data` e `hora` são apresentados no fuso de São Paulo.

## Configuração de CORS e deploy

Por padrão, a API aceita o frontend local em `http://localhost:5173` e **qualquer domínio `*.vercel.app`** (previews e produção). No Render, configure `FRONTEND_ORIGINS` com uma lista separada por vírgulas contendo a origem publicada do frontend, sem barra final. O Render fornece a variável `PORT`; localmente, o servidor usa a porta `4320`.

**Deploy em produção:**
- API (Render): https://api-relogio.onrender.com
- Frontend (Vercel): https://relogiofrontend.vercel.app
