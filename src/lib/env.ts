export const env = {
  get databaseUrl() { return process.env.DATABASE_URL ?? ""; },
  get adminUser() { return process.env.ADMIN_USER ?? "anderson"; },
  get adminPassword() { return process.env.ADMIN_PASSWORD ?? ""; },
  get authSecret() { return process.env.AUTH_SECRET ?? ""; },
  get appUrl() { return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, ""); },
  get isProduction() { return process.env.NODE_ENV === "production"; },
  get demoMode() { return !process.env.DATABASE_URL; },
  get shopeeAppId() { return (process.env.SHOPEE_AFFILIATE_APP_ID ?? "").trim(); },
  get shopeeAppSecret() { return (process.env.SHOPEE_AFFILIATE_APP_SECRET ?? "").trim(); },
  get shopeeKeywords() {
    return (process.env.SHOPEE_RADAR_KEYWORDS ?? "casa,cozinha,beleza,tech")
      .split(",").map((k) => k.trim()).filter(Boolean);
  },
  get telegramBotToken() { return process.env.TELEGRAM_BOT_TOKEN ?? ""; },
  get telegramChannelId() { return process.env.TELEGRAM_CHANNEL_ID ?? ""; },
  get waAkgBaseUrl() { return (process.env.WA_AKG_BASE_URL ?? "").replace(/\/$/, ""); },
  get waAkgApiKey() { return process.env.WA_AKG_API_KEY ?? ""; },
  get waAkgSessionId() { return process.env.WA_AKG_SESSION_ID ?? ""; },
  get waAkgGroupId() { return process.env.WA_AKG_GROUP_ID ?? ""; },
  get whatsappGroupUrl() { return process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL ?? ""; },
  get telegramChannelUrl() { return process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL ?? ""; },
  get cronSecret() { return process.env.CRON_SECRET ?? ""; },
};

export function integrationStatus() {
  return [
    { name: "Shopee Open API", ready: Boolean(env.shopeeAppId && env.shopeeAppSecret), hint: "Aguardando liberação da Shopee; até lá, entrada manual." },
    { name: "Mercado Livre", ready: true, hint: "Manual assistido: gerar o link meli.la e colar aqui." },
    { name: "Amazon Associados", ready: true, hint: "Manual assistido: gerar o link na barra SiteStripe (amzn.to ou tag=) e colar aqui." },
    { name: "Magalu Divulgador", ready: true, hint: "Manual assistido: copiar o link do produto dentro da sua loja magazinevoce.com.br." },
    { name: "Telegram", ready: Boolean(env.telegramBotToken && env.telegramChannelId), hint: "Criar bot no BotFather e colocar como admin do canal." },
    { name: "WhatsApp via WA-AKG", ready: Boolean(env.waAkgBaseUrl && env.waAkgApiKey && env.waAkgSessionId && env.waAkgGroupId), hint: "Número separado, sessão no WA-AKG e grupo de achadinhos." },
    { name: "Banco Neon", ready: Boolean(env.databaseUrl), hint: "Sem DATABASE_URL o app roda em demonstração em memória." },
  ];
}
