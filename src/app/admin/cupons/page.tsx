import { AdminShell } from "@/components/AdminShell";
import { MARKETPLACE_LABELS } from "@/lib/types";
import { CouponForm, DeleteCouponButton } from "@/components/ClientActions";
import { formatBRL } from "@/lib/offer-utils";
import { listCoupons } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function CouponsPage() {
  const coupons = await listCoupons();
  return (
    <AdminShell title="Cupons">
      <p className="lead" style={{ marginBottom: 22 }}>
        Cadastre uma vez: quando a oferta se encaixa nas regras, o preço final
        com cupom e o código entram sozinhos na mensagem.
      </p>
      <CouponForm />
      <section className="card" style={{ marginTop: 22 }}>
        <h2>Cupons ativos</h2>
        <table className="table">
          <thead><tr><th>Código</th><th>Loja</th><th>Regra</th><th>Validade</th><th></th></tr></thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td><strong>{coupon.code}</strong><div className="muted">{coupon.description}</div></td>
                <td>{MARKETPLACE_LABELS[coupon.marketplace]}</td>
                <td>
                  {coupon.discountPercent ? `${coupon.discountPercent}% OFF` : ""}
                  {coupon.minPriceCents ? ` acima de ${formatBRL(coupon.minPriceCents)}` : ""}
                  {coupon.maxDiscountCents ? `, teto ${formatBRL(coupon.maxDiscountCents)}` : ""}
                  {coupon.category ? `, só ${coupon.category}` : ""}
                </td>
                <td>{coupon.validUntil ? new Date(coupon.validUntil).toLocaleString("pt-BR") : "sem prazo"}</td>
                <td><DeleteCouponButton id={coupon.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {coupons.length === 0 ? <p className="muted">Nenhum cupom cadastrado ainda.</p> : null}
      </section>
    </AdminShell>
  );
}
