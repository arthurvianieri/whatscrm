# WhatsCRM 💬

CRM completo integrado ao WhatsApp via **Evolution API**. Gerencie contatos, funil de vendas, conversas e campos personalizados em uma única interface.

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Backend | Node.js + Express (ESM) |
| Frontend | React + Vite |
| Banco de dados | Supabase (PostgreSQL) |
| WhatsApp | Evolution API |
| Deploy | Railway |

---

## Instalação local

```bash
# 1. Clone e instale dependências
cd whatscrm
npm install
cd client && npm install  # instalar deps do frontend separadamente

# 2. Copie o .env
cp .env.example .env
# Edite .env com suas credenciais

# 3. Rode em modo dev
npm run dev
```

Acesse: `http://localhost:5173`

---

## Banco de dados (Supabase)

Execute no SQL Editor do Supabase:

```sql
CREATE TABLE contacts (
  id uuid default gen_random_uuid() primary key,
  name text,
  phone text unique,
  stage text default 'Lead',
  company text,
  deal_value text,
  origin text,
  priority text default 'Normal',
  follow_up_date date,
  created_at timestamp default now()
);

CREATE TABLE messages (
  id uuid default gen_random_uuid() primary key,
  contact_id uuid references contacts(id),
  direction text,
  text text,
  created_at timestamp default now()
);

CREATE TABLE custom_fields (
  id uuid default gen_random_uuid() primary key,
  name text,
  type text,
  created_at timestamp default now()
);
```

---

## Variáveis de ambiente

```env
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_KEY=eyJhbGci...
EVOLUTION_URL=https://sua-evolution.up.railway.app
EVOLUTION_KEY=sua_api_key
EVOLUTION_INSTANCE=nome_da_instancia
PORT=3000
```

---

## Deploy no Railway

1. Faça push no GitHub
2. Conecte o repositório no [Railway](https://railway.app)
3. Configure as variáveis de ambiente no painel
4. **Build command:** `npm run build`
5. **Start command:** `npm start`
6. Copie a URL pública gerada

### Configurar webhook na Evolution API

```bash
curl -X POST ${EVOLUTION_URL}/webhook/set/${EVOLUTION_INSTANCE} \
  -H "apikey: ${EVOLUTION_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://SUA-URL.up.railway.app/webhook", "events": ["MESSAGES_UPSERT"]}'
```

Ou use a página **Webhook / API** dentro do próprio CRM.

---

## Funcionalidades

| Página | Descrição |
|--------|-----------|
| **Contatos** | Tabela com busca, stats por etapa, modal criar/editar |
| **Funil** | Kanban drag-and-drop com 5 colunas |
| **Conversas** | Chat em tempo real (polling 5s), painel de detalhes |
| **Campos Extras** | Campos personalizados por tipo |
| **Webhook / API** | URL do webhook, exemplos por provedor |

---

## API Endpoints

```
POST /webhook                    — Recebe mensagens (Evolution API)

GET  /api/contacts               — Lista contatos
GET  /api/contacts/:id           — Detalhe do contato
POST /api/contacts               — Cria contato
PATCH /api/contacts/:id          — Atualiza contato
DELETE /api/contacts/:id         — Remove contato

GET  /api/messages/:contactId    — Histórico de mensagens
POST /api/send                   — Envia mensagem via WhatsApp

GET  /api/fields                 — Lista campos personalizados
POST /api/fields                 — Cria campo { name, type }
DELETE /api/fields/:id           — Remove campo
```
