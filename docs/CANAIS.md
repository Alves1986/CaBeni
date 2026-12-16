# Canais do CaBeni — Telegram e WhatsApp

O CaBeni publica a mesma oferta nos dois canais pela fila. A criação das
contas/canais é feita pelo Anderson nos aplicativos; o sistema só recebe
as credenciais por variável de ambiente na Vercel. Nenhum token vai para
chat, repositório ou frontend.

## Telegram

1. No Telegram, criar um **canal público** (ex.: "CaBeni Achadinhos",
   usuário `@cabeniachadinhos` se estiver livre).
2. Falar com o **@BotFather**, comando `/newbot`, nome "CaBeni Ofertas" e
   usuário terminado em `bot` (ex.: `@cabeni_ofertas_bot`).
3. Guardar o token que o BotFather entrega.
4. No canal, adicionar o bot como **administrador** com permissão de postar.
5. Na Vercel (projeto cabeni → Settings → Environment Variables), criar:
   - `TELEGRAM_BOT_TOKEN` = token do BotFather (Production + Preview)
   - `TELEGRAM_CHANNEL_ID` = `@cabeniachadinhos` (ou o usuário escolhido)

## WhatsApp via WA-AKG

Contrato conferido no código do WA-AKG:

- Texto: `POST {WA_AKG_BASE_URL}/api/messages/{sessionId}/{jid}/send`
  com header `x-api-key` e corpo `{ "message": "..." }`.
- Foto com legenda: `POST .../api/messages/{sessionId}/{jid}/media`
  multipart com `file`, `type=image` e `caption`.
- Grupo usa JID no formato `120363...@g.us`; canal (newsletter) usa
  `...@newsletter` e exige imagem JPEG.

Passo a passo:

1. Usar um **número separado** para o canal (não o pessoal), conectado
   como sessão própria no WA-AKG.
2. Criar o grupo de achadinhos nesse número e deixar só administradores
   postarem (Configurações do grupo → Enviar mensagens → Somente admins).
3. No painel do WA-AKG, pegar: ID da sessão, JID do grupo e a API key
   do usuário dono da sessão.
4. Na Vercel, criar:
   - `WA_AKG_BASE_URL` = endereço do painel WA-AKG
   - `WA_AKG_API_KEY` = chave do usuário no WA-AKG
   - `WA_AKG_SESSION_ID` = ID da sessão do número do canal
   - `WA_AKG_GROUP_ID` = JID do grupo (`...@g.us`)

## Depois de ligar

1. Redeploy na Vercel para as variáveis valerem.
2. No painel do CaBeni, tela **Canais** deve mostrar Telegram e WhatsApp
   como "Pronto".
3. Cadastrar uma oferta de teste, agendar e publicar pela fila para
   conferir foto, texto e link curto nos dois canais.
