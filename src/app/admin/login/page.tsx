import { LoginForm } from "@/components/ClientActions";

export default function LoginPage() {
  return (
    <main className="login-wrap">
      <div className="login-brand">
        <img src="/icon.svg" alt="CaBeni" />
        <div>
          <strong style={{ fontSize: 20 }}>CaBeni</strong>
          <div className="muted" style={{ fontSize: 14 }}>Painel do canal de achadinhos</div>
        </div>
      </div>
      <h1>Entrar no painel</h1>
      <LoginForm />
    </main>
  );
}
