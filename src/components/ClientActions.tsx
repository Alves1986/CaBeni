"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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
      await postJson(`/api/offers/${offerId}`, { action });
      setMessage(action === "schedule" ? "Agendada para WhatsApp e Telegram." : "Feito.");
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

export function NewOfferForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage(""); setError("");
    const form = new FormData(event.currentTarget);
    try {
      await postJson("/api/offers", Object.fromEntries(form.entries()));
      setMessage("Oferta salva e aprovada. Agora é só agendar no Radar ou na tela Hoje.");
      event.currentTarget.reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally { setBusy(false); }
  }

  return (
    <form className="form card" onSubmit={submit}>
      <div className="form-grid">
        <label className="field"><span>Marketplace</span>
          <select name="marketplace" defaultValue="mercado-livre">
            <option value="mercado-livre">Mercado Livre</option>
            <option value="shopee">Shopee</option>
          </select>
        </label>
        <label className="field"><span>Categoria/nicho</span>
          <input name="category" placeholder="casa, cozinha, tech..." required />
        </label>
      </div>
      <label className="field"><span>Título da oferta</span>
        <input name="title" placeholder="Nome curto e claro do produto" required />
      </label>
      <label className="field"><span>Seu link de afiliado</span>
        <input name="affiliateUrl" type="url" placeholder="Cole o link gerado no portal do afiliado" required />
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
    const form = new FormData(event.currentTarget);
    try {
      await postJson("/api/auth/login", { password: form.get("password") });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }
  return (
    <form className="form card" onSubmit={submit} style={{ maxWidth: 460 }}>
      <label className="field"><span>Senha do painel</span>
        <input name="password" type="password" required autoFocus />
      </label>
      {error ? <div className="notice error">{error}</div> : null}
      <button className="button">Entrar</button>
    </form>
  );
}
