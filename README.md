# CaBeni

Canal de achadinhos do Anderson, nomeado em homenagem aos filhos Caio e Benicio.
Redesenho do antigo `hub-ofertas-multicanal`: primeiro o canal próprio valida
audiência, cliques e comissão; SaaS só depois, se provar valor.

## O que já está estruturado

- Vitrine pública com ofertas aprovadas e botões para os canais.
- Painel do Anderson: Hoje, Radar, Nova oferta, Fila, Canais e Resultados.
- Entrada manual Shopee/Mercado Livre colando link de afiliado.
- Radar Shopee pela Open API oficial de afiliados (aguardando liberação da conta).
- Curadoria com nota da oferta, aprovação, agendamento e fila espaçada.
- Publicação no Telegram (Bot API) e no WhatsApp via WA-AKG.
- Link curto próprio `/o/slug` com contagem de cliques por canal.
- Schema Drizzle/Postgres pronto para Neon, com `owner_id` desde o início.

## Rodar local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Sem `DATABASE_URL`, o app roda em modo demonstração com dados de exemplo em
memória. Sem `ADMIN_PASSWORD` em desenvolvimento, o painel abre com aviso de
modo demonstração; em produção, senha e `AUTH_SECRET` são obrigatórios.

## Validação

```bash
npm test
npm run build
```

## Próximos passos

1. Quando a Shopee liberar a Open API, preencher `SHOPEE_AFFILIATE_APP_ID` e
   `SHOPEE_AFFILIATE_APP_SECRET` no ambiente (nunca no chat/repositório).
2. Criar o banco no Neon, aplicar a migration e cadastrar `DATABASE_URL`.
3. Criar canal do Telegram + bot admin e grupo de WhatsApp em número separado,
   ligando a sessão no WA-AKG.
4. Publicar na Vercel e agendar cron para `/api/radar/shopee` e `/api/queue/run`
   com `CRON_SECRET`.
