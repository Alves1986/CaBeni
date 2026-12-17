"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      className="button small ghost"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
        router.push("/admin/login");
        router.refresh();
      }}
    >
      Sair
    </button>
  );
}
