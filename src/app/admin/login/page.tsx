import { LoginForm } from "@/components/ClientActions";

export default function LoginPage() {
  return (
    <main className="login-wrap">
      <div className="login-brand">
        <img src="/icon.svg" alt="CaBeni" />
        <div>
          <strong style={{ fontSize: 20 }}>CaBeni</strong>
          <div className="muted" style={{ fontSize: 14 }}>Gestão da loja</div>
        </div>
      </div>
      <h1>Entrar na gestão</h1>
      <LoginForm />
    </main>
  );
}
