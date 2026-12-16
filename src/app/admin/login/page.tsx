import { LoginForm } from "@/components/ClientActions";

export default function LoginPage() {
  return (
    <main className="section">
      <p className="eyebrow">CaBeni</p>
      <h1 style={{ fontSize: "clamp(38px, 6vw, 62px)" }}>Entrar no painel</h1>
      <LoginForm />
    </main>
  );
}
