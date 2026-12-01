// Página de Visão Geral — Painel Web Cultivo (Next.js Server Component)
import { apiFetch, centsToBrl } from "../lib/api";

export default async function OverviewPage() {
  let users: any[] = [];
  let products: any[] = [];
  let orders: any[] = [];
  let posts: any[] = [];

  try {
    const [u, p, o, c] = await Promise.all([
      apiFetch<any>("/api/users"),
      apiFetch<any>("/api/products"),
      apiFetch<any>("/api/orders"),
      apiFetch<any>("/api/community/posts"),
    ]);
    users = u.users || [];
    products = p.products || [];
    orders = o.orders || [];
    posts = c.posts || [];
  } catch {}

  const totalBrl = orders.reduce((s: number, o: any) => s + (o.totalBrlCents || 0), 0);
  const pending = orders.filter((o: any) => o.status !== "delivered");
  const totalFagulhas = users.reduce((s: number, u: any) => s + (u.fagulhas || 0), 0);
  const totalFaiscas = users.reduce((s: number, u: any) => s + (u.faiscas || 0), 0);

  const kpis = [
    { label: "Volume de pedidos (R$)", value: centsToBrl(totalBrl), sub: `${orders.length} pedidos` },
    { label: "Pedidos em aberto", value: String(pending.length), sub: `${products.filter((p: any) => p.available).length} produtos ativos` },
    { label: "Fagulhas em circulação", value: String(totalFagulhas), sub: `${totalFaiscas} Faíscas` },
    { label: "Contas cadastradas", value: String(users.length), sub: `${posts.length} publicações na Comunidade` },
  ];

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, margin: 0 }}>Visão Geral</h1>
        <p style={{ color: "#4e5d53", fontSize: 13, marginTop: 4 }}>Operação única da cidade · Cultivo</p>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: 12, marginBottom: 20 }}>
        {kpis.map((k) => (
          <div key={k.label} style={{ background: "#fff", borderRadius: 14, border: "1px solid #dce4de", padding: "14px 16px" }}>
            <span style={{ fontSize: 11.5, color: "#4e5d53" }}>{k.label}</span>
            <strong style={{ display: "block", fontSize: 22, marginTop: 4 }}>{k.value}</strong>
            <small style={{ fontSize: 11, color: "#156c44", fontWeight: 600 }}>{k.sub}</small>
          </div>
        ))}
      </div>

      {/* Últimos pedidos */}
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #dce4de", overflow: "hidden", marginBottom: 20 }}>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid #dce4de", fontWeight: 700, fontSize: 14 }}>
          Últimos Pedidos
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f5f7f5" }}>
              {["Código", "Cliente", "Bairro", "Valor", "Status"].map((h) => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, textTransform: "uppercase", color: "#76847a", fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.slice(0, 6).map((o: any) => (
              <tr key={o.id} style={{ borderBottom: "1px solid #f0f4f1" }}>
                <td style={{ padding: "11px 14px", fontWeight: 700 }}>#{o.code}</td>
                <td style={{ padding: "11px 14px" }}>{o.customerName}</td>
                <td style={{ padding: "11px 14px", color: "#76847a" }}>{o.neighborhood}</td>
                <td style={{ padding: "11px 14px", fontWeight: 700 }}>{centsToBrl(o.totalBrlCents)}</td>
                <td style={{ padding: "11px 14px" }}>
                  <span style={{ background: o.status === "delivered" ? "#e4f3ea" : "#fff1e6", color: o.status === "delivered" ? "#0e4a2f" : "#a8400a", padding: "3px 9px", borderRadius: 99, fontSize: 11, fontWeight: 700 }}>
                    {o.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Carteiras */}
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #dce4de", overflow: "hidden" }}>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid #dce4de", fontWeight: 700, fontSize: 14 }}>
          Carteiras (R$ e Moeda Solidária)
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f5f7f5" }}>
              {["Participante", "Nível", "Reais (R$)", "Fagulhas", "Faíscas"].map((h) => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, textTransform: "uppercase", color: "#76847a", fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u: any) => (
              <tr key={u.id} style={{ borderBottom: "1px solid #f0f4f1" }}>
                <td style={{ padding: "11px 14px" }}>
                  <strong>{u.name}</strong>
                  <div style={{ fontSize: 11, color: "#76847a" }}>{u.email}</div>
                </td>
                <td style={{ padding: "11px 14px" }}>
                  <span style={{ background: "#e4f3ea", color: "#0e4a2f", padding: "3px 9px", borderRadius: 99, fontSize: 11, fontWeight: 700 }}>{u.role}</span>
                </td>
                <td style={{ padding: "11px 14px", fontWeight: 700 }}>{centsToBrl(u.brlBalanceCents)}</td>
                <td style={{ padding: "11px 14px" }}>{u.fagulhas}</td>
                <td style={{ padding: "11px 14px" }}>{u.faiscas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
