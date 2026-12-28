import { AdminShell } from "@/components/AdminShell";
import { NewOfferForm } from "@/components/ClientActions";

export default function NewOfferPage() {
  return (
    <AdminShell title="Nova oferta manual">
      <p className="lead" style={{ marginBottom: 22 }}>
        Para Mercado Livre, Amazon, Magalu e, enquanto a Open API não sai, também para Shopee:
        gere seu link de afiliado no portal, cole aqui e o CaBeni cuida da fila.
      </p>
      <NewOfferForm />
    </AdminShell>
  );
}
