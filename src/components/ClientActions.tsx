"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "Algo deu errado");
  return data;
}

export function OfferActions({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function act(action: string) {
    setBusy(action);
    setMessage("");
    try {
      const data = await postJson(`/api/offers/${offerId}`, { action });
      const names = ((data.channels ?? []) as string[]).map((c) => (c === "whatsapp" ? "WhatsApp" : "Telegram"));
      setMessage(action === "schedule" ? `Agendada para ${names.join(" e ")}.` : "Feito.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy("");
    }
  }

  return (
    <div>
      <div className="actions" style={{ marginTop: 8 }}>
        <button className="button small" disabled={Boolean(busy)} onClick={() => act("approve")}>Aprovar</button>
        <button className="button small secondary" disabled={Boolean(busy)} onClick={() => act("schedule")}>Agendar nos canais</button>
        <button className="button small ghost" disabled={Boolean(busy)} onClick={() => act("reject")}>Descartar</button>
      </div>
      {message ? <p className="muted">{message}</p> : null}
    </div>
  );
}

export function RadarButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <div>
      <button className="button" disabled={busy} onClick={async () => {
        setBusy(true); setMessage("");
        try {
          const data = await postJson("/api/radar/shopee", {});
          setMessage(`Radar rodou: ${data.found} ofertas encontradas, ${data.inserted} novas na curadoria.`);
          router.refresh();
        } catch (error) {
          setMessage(error instanceof Error ? error.message : String(error));
        } finally { setBusy(false); }
      }}>
        {busy ? "Garimpando..." : "Rodar radar Shopee agora"}
      </button>
      {message ? <p className="muted">{message}</p> : null}
    </div>
  );
}

export function QueueButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <div>
      <button className="button" disabled={busy} onClick={async () => {
        setBusy(true); setMessage("");
        try {
          const data = await postJson("/api/queue/run", {});
          setMessage(data.due === 0 ? "Nenhuma publicação vencida na fila." : `${data.due} publicação(ões) processada(s).`);
          router.refresh();
        } catch (error) {
          setMessage(error instanceof Error ? error.message : String(error));
        } finally { setBusy(false); }
      }}>
        {busy ? "Publicando..." : "Publicar vencidas agora"}
      </button>
      {message ? <p className="muted">{message}</p> : null}
    </div>
  );
}

export function PriceCheckButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function run() {
    setBusy(true); setMessage("");
    try {
      const data = await postJson("/api/price-check", {});
      const changed = (data.changed ?? []) as { title: string; fromCents: number; toCents: number }[];
      const money = (cents: number) => `R$ ${(cents / 100).toFixed(2).replace(".", ",")}`;
      setMessage(
        changed.length
          ? `Preços ajustados: ${changed.map((c) => `${c.title.slice(0, 40)}... ${money(c.fromCents)} → ${money(c.toCents)}`).join(" · ")}`
          : `Conferi ${data.checked} oferta(s): nenhum preço mudou.`,
      );
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : String(err));
    } finally { setBusy(false); }
  }
  return (
    <div>
      <button className="button secondary" disabled={busy} onClick={run}>
        {busy ? "Conferindo preços..." : "🔄 Conferir preços no marketplace"}
      </button>
      {message ? <div className="notice" style={{ marginTop: 12 }}>{message}</div> : null}
    </div>
  );
}

export function NewOfferForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function setField(name: string, value: string) {
    const field = formRef.current?.elements.namedItem(name) as
      | HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    if (field && value) field.value = value;
  }

  async function importFromLink() {
    const form = formRef.current;
    if (!form) return;
    const url = (form.elements.namedItem("affiliateUrl") as HTMLInputElement)?.value.trim();
    if (!url) { setError("Cole o link do produto primeiro."); return; }
    setImporting(true); setMessage(""); setError("");
    try {
      const data = await postJson("/api/offers/import", { url });
      const offer = data.offer as {
        marketplace: string; title: string; priceCents?: number;
        oldPriceCents?: number; imageUrl?: string; category: string;
      };
      const money = (cents?: number) =>
        cents ? (cents / 100).toFixed(2).replace(".", ",") : "";
      setField("marketplace", offer.marketplace);
      setField("title", offer.title);
      setField("price", money(offer.priceCents));
      setField("oldPrice", money(offer.oldPriceCents));
      setField("imageUrl", offer.imageUrl ?? "");
      setField("category", offer.category);
      setMessage(
        offer.priceCents
          ? "Oferta puxada e preenchida. Confira preço e categoria, depois salve."
          : "Título e foto preenchidos, mas não achei o preço na página. Informe o preço e salve.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally { setImporting(false); }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage(""); setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await postJson("/api/offers", Object.fromEntries(form.entries()));
      setMessage("Oferta salva e aprovada. Agora é só agendar no Radar ou na tela Hoje.");
      formElement.reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally { setBusy(false); }
  }

  return (
    <form className="form card" onSubmit={submit} ref={formRef}>
      <label className="field"><span>Seu link de afiliado</span>
        <input name="affiliateUrl" type="url" placeholder="ML: meli.la · Shopee: compartilhamento · Amazon: amzn.to/tag= · Magalu: link da sua loja" required />
      </label>
      <button className="button secondary" type="button" disabled={importing} onClick={importFromLink}>
        {importing ? "Puxando oferta..." : "⬇️ Puxar oferta e preencher tudo"}
      </button>
      <div className="form-grid">
        <label className="field"><span>Marketplace</span>
          <select name="marketplace" defaultValue="mercado-livre">
            <option value="mercado-livre">Mercado Livre</option>
            <option value="shopee">Shopee</option>
            <option value="amazon">Amazon</option>
            <option value="magalu">Magalu</option>
          </select>
        </label>
        <label className="field"><span>Categoria/nicho</span>
          <input name="category" placeholder="casa, cozinha, tech..." required />
        </label>
      </div>
      <label className="field"><span>Título da oferta</span>
        <input name="title" placeholder="Nome curto e claro do produto" required />
      </label>
      <div className="form-grid">
        <label className="field"><span>Preço atual (R$)</span>
          <input name="price" inputMode="decimal" placeholder="49,90" required />
        </label>
        <label className="field"><span>Preço antigo (R$, opcional)</span>
          <input name="oldPrice" inputMode="decimal" placeholder="99,90" />
        </label>
      </div>
      <div className="form-grid">
        <label className="field"><span>Comissão % (opcional)</span>
          <input name="commissionRate" inputMode="decimal" placeholder="10" />
        </label>
        <label className="field"><span>URL da foto (opcional)</span>
          <input name="imageUrl" type="url" placeholder="https://..." />
        </label>
      </div>
      <div className="form-grid">
        <label className="field"><span>Código do cupom (opcional)</span>
          <input name="couponCode" placeholder="CABENI10" /></label>
        <label className="field"><span>Preço com cupom (R$, opcional)</span>
          <input name="couponPrice" inputMode="decimal" placeholder="39,90" /></label>
      </div>
      <label className="field"><span>Copy personalizada (opcional, use {"{link}"})</span>
        <textarea name="copy" rows={4} placeholder="Deixe vazio para o CaBeni montar a mensagem." />
      </label>
      {message ? <div className="notice success">{message}</div> : null}
      {error ? <div className="notice error">{error}</div> : null}
      <button className="button" disabled={busy}>{busy ? "Salvando..." : "Salvar oferta"}</button>
    </form>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await postJson("/api/auth/login", { user: form.get("user"), password: form.get("password") });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }
  return (
    <form className="form card" onSubmit={submit} style={{ maxWidth: 460 }}>
      <label className="field"><span>Login</span>
        <input name="user" type="text" required autoFocus autoComplete="username" />
      </label>
      <label className="field"><span>Senha</span>
        <input name="password" type="password" required autoComplete="current-password" />
      </label>
      {error ? <div className="notice error">{error}</div> : null}
      <button className="button">Entrar</button>
    </form>
  );
}

export function SettingsForm({ initial }: { initial: Record<string, unknown> }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const value = (key: string) => String(initial[key] ?? "");
  const list = (key: string) => (Array.isArray(initial[key]) ? (initial[key] as string[]).join(", ") : "");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const split = (name: string) => String(form.get(name) ?? "").split(",").map((item) => item.trim()).filter(Boolean);
    try {
      await postJson("/api/settings", {
        keywords: split("keywords"),
        negativeWords: split("negativeWords"),
        minPriceCents: Math.round(Number(String(form.get("minPrice")).replace(",", ".")) * 100) || 0,
        maxPriceCents: Math.round(Number(String(form.get("maxPrice")).replace(",", ".")) * 100) || 0,
        minDiscountPercent: Number(form.get("minDiscountPercent")) || 0,
        minCommissionRate: Number(form.get("minCommissionRate")) || 0,
        dedupHours: Number(form.get("dedupHours")) || 72,
        sendWindowStart: form.get("sendWindowStart"),
        sendWindowEnd: form.get("sendWindowEnd"),
        intervalMinutes: Number(form.get("intervalMinutes")) || 30,
        jitterMinutes: Number(form.get("jitterMinutes")) || 0,
        brandOnImage: form.get("brandOnImage") === "on",
        copyTemplate: form.get("copyTemplate") ?? "",
      });
      setMessage("Automação salva. Vale para o próximo radar e para a fila.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally { setBusy(false); }
  }

  return (
    <form className="form card" onSubmit={submit}>
      <h2>Radar Shopee</h2>
      <label className="field"><span>Palavras-chave (separadas por vírgula)</span>
        <input name="keywords" defaultValue={list("keywords")} /></label>
      <label className="field"><span>Palavras negativas — nunca postar</span>
        <input name="negativeWords" defaultValue={list("negativeWords")} placeholder="usado, quebrado, réplica" /></label>
      <div className="form-grid">
        <label className="field"><span>Preço mínimo (R$)</span>
          <input name="minPrice" inputMode="decimal" defaultValue={Number(initial.minPriceCents ?? 0) / 100 || ""} /></label>
        <label className="field"><span>Preço máximo (R$)</span>
          <input name="maxPrice" inputMode="decimal" defaultValue={Number(initial.maxPriceCents ?? 0) / 100 || ""} /></label>
        <label className="field"><span>Desconto mínimo %</span>
          <input name="minDiscountPercent" type="number" min="0" max="100" defaultValue={value("minDiscountPercent")} /></label>
        <label className="field"><span>Comissão mínima %</span>
          <input name="minCommissionRate" type="number" min="0" max="100" defaultValue={value("minCommissionRate")} /></label>
      </div>
      <h2>Fila anti-ban</h2>
      <div className="form-grid">
        <label className="field"><span>Não repetir produto por (horas)</span>
          <input name="dedupHours" type="number" min="1" defaultValue={value("dedupHours")} /></label>
        <label className="field"><span>Intervalo entre ofertas (minutos)</span>
          <input name="intervalMinutes" type="number" min="1" defaultValue={value("intervalMinutes")} /></label>
        <label className="field"><span>Variação aleatória (minutos)</span>
          <input name="jitterMinutes" type="number" min="0" defaultValue={value("jitterMinutes")} /></label>
        <label className="field"><span>Janela de envio</span>
          <span style={{ display: "flex", gap: 8 }}>
            <input name="sendWindowStart" type="time" defaultValue={value("sendWindowStart")} />
            <input name="sendWindowEnd" type="time" defaultValue={value("sendWindowEnd")} />
          </span></label>
      </div>
      <h2>Mensagem</h2>
      <label className="field"><span>Layout personalizado (opcional)</span>
        <textarea name="copyTemplate" rows={6} defaultValue={value("copyTemplate")}
          placeholder={"🔥 {titulo}\n\n💰 De {preco_antigo} por {preco} ({desconto})\n{bloco_cupom}\n\n👉 {link}"} /></label>
      <p className="muted">Variáveis: {"{titulo} {preco} {preco_antigo} {desconto} {cupom} {preco_cupom} {bloco_cupom} {categoria} {canal} {link}"}</p>
      <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 800 }}>
        <input name="brandOnImage" type="checkbox" defaultChecked={Boolean(initial.brandOnImage)} style={{ width: "auto" }} />
        Marca do CaBeni na foto da oferta
      </label>
      {message ? <div className="notice success">{message}</div> : null}
      <button className="button" disabled={busy}>{busy ? "Salvando..." : "Salvar automação"}</button>
    </form>
  );
}

export function CouponForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await postJson("/api/coupons", Object.fromEntries(form.entries()));
      setMessage("Cupom salvo. O radar aplica sozinho quando a oferta se encaixa.");
      formElement.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }
  return (
    <form className="form card" onSubmit={submit}>
      <h2>Novo cupom</h2>
      <div className="form-grid">
        <label className="field"><span>Marketplace</span>
          <select name="marketplace"><option value="shopee">Shopee</option><option value="mercado-livre">Mercado Livre</option><option value="amazon">Amazon</option><option value="magalu">Magalu</option></select></label>
        <label className="field"><span>Código</span><input name="code" required placeholder="CABENI10" /></label>
        <label className="field"><span>Desconto %</span><input name="discountPercent" inputMode="decimal" placeholder="10" /></label>
        <label className="field"><span>Compra mínima (R$)</span><input name="minPrice" inputMode="decimal" placeholder="49,90" /></label>
        <label className="field"><span>Teto do desconto (R$)</span><input name="maxDiscount" inputMode="decimal" placeholder="20,00" /></label>
        <label className="field"><span>Categoria (opcional)</span><input name="category" placeholder="casa" /></label>
      </div>
      <label className="field"><span>Descrição</span><input name="description" placeholder="10% OFF acima de R$ 49,90" /></label>
      <label className="field"><span>Válido até</span><input name="validUntil" type="datetime-local" /></label>
      {message ? <div className="notice success">{message}</div> : null}
      <button className="button">Salvar cupom</button>
    </form>
  );
}

export function DeleteCouponButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button className="button small ghost" onClick={async () => {
      await fetch(`/api/coupons?id=${id}`, { method: "DELETE" });
      router.refresh();
    }}>Excluir</button>
  );
}

export function MessageForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await postJson("/api/messages", Object.fromEntries(form.entries()));
      setMessage("Mensagem programada. Ela sai pela fila no horário marcado.");
      formElement.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }
  return (
    <form className="form card" onSubmit={submit}>
      <h2>Programar mensagem no grupo</h2>
      <div className="form-grid">
        <label className="field"><span>Canal</span>
          <select name="channel"><option value="ambos">WhatsApp e Telegram</option><option value="whatsapp">Só WhatsApp</option><option value="telegram">Só Telegram</option></select></label>
        <label className="field"><span>Quando</span><input name="scheduledAt" type="datetime-local" required /></label>
      </div>
      <label className="field"><span>Texto</span>
        <textarea name="text" rows={4} required placeholder="Bom dia! Hoje tem garimpo de cozinha a partir das 9h 👀" /></label>
      {message ? <div className="notice success">{message}</div> : null}
      <button className="button">Programar</button>
    </form>
  );
}
