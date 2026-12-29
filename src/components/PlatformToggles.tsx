"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MARKETPLACE_LABELS, type Marketplace } from "@/lib/types";

const PLATFORMS = Object.keys(MARKETPLACE_LABELS) as Marketplace[];

export function PlatformToggles({ hiddenPlatforms }: { hiddenPlatforms: Marketplace[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function toggle(platform: Marketplace) {
    setBusy(platform);
    setMessage("");
    try {
      const current = await fetch("/api/settings").then((r) => r.json());
      const next = hiddenPlatforms.includes(platform)
        ? hiddenPlatforms.filter((p) => p !== platform)
        : [...hiddenPlatforms, platform];
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...current.settings, hiddenPlatforms: next }),
      });
      if (!response.ok) throw new Error("Não consegui salvar");
      setMessage(
        next.includes(platform)
          ? `${MARKETPLACE_LABELS[platform]} oculto na loja.`
          : `${MARKETPLACE_LABELS[platform]} visível na loja.`,
      );
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy("");
    }
  }

  return (
    <div style={{ marginBottom: 18 }}>
      <p className="eyebrow" style={{ marginBottom: 8 }}>Plataformas na loja</p>
      <div className="radar-tabs">
        {PLATFORMS.map((platform) => {
          const hidden = hiddenPlatforms.includes(platform);
          return (
            <button
              key={platform}
              type="button"
              className={`radar-tab${hidden ? "" : " active"}`}
              disabled={busy === platform}
              onClick={() => toggle(platform)}
              title={hidden ? "Mostrar na loja" : "Ocultar da loja"}
            >
              {hidden ? "🚫" : "👁"} {MARKETPLACE_LABELS[platform]} {hidden ? "(oculto)" : ""}
            </button>
          );
        })}
      </div>
      {message ? <p className="muted" style={{ marginTop: 6, fontSize: 13 }}>{message}</p> : null}
    </div>
  );
}
