# Arquitetura do CaBeni

## Princípio

Um operador primeiro. Nada de cadastro público, planos ou cobrança até o canal
do Anderson provar clique, pedido e comissão por 30 dias.

## Fluxo

Radar Shopee / entrada manual ML+Shopee -> curadoria -> fila -> WhatsApp e
Telegram -> link curto /o/slug -> clique medido -> relatório da Shopee por sub ID.

## Decisões

- Next.js + TypeScript + Neon/Postgres + Vercel, stack que o Anderson já usa.
- Cada marketplace entra por adaptador próprio: Shopee automático pela Open API
  oficial; Mercado Livre manual assistido, porque não há API pública de afiliados.
- Comissão cai direto na conta de afiliado do Anderson; a plataforma não
  intermedia dinheiro.
- Registros nascem com `owner_id` para o futuro SaaS não exigir reescrita.
- Segredos só em variável de ambiente. Chave da Shopee nunca vai para chat,
  repositório ou frontend.
- Fila com espaçamento e validade curta da oferta para reduzir spam e oferta vencida.

## Fora do MVP

Cadastro público, planos, cobrança, cofre de credenciais de terceiros, outros
marketplaces, vitrine de comparação e alerta de preço para consumidor.
