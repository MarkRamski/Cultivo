"use client";
import { useEffect, useState } from "react";
import { AdminGate, cardStyle, thStyle, tdStyle, btnGhost } from "../../components/AdminGate";
import { panelApi, centsToBrl, ORDER_STATUS } from "../../lib/panelApi";

type Order = { id: string; code: string; customerName: string; neighborhood: string; address: string; totalBrlCents: number; payMode: string; status: string; createdAt: string; items: { name: string; qty: number }[] };

const STATUS_FLOW = ["confirmed","preparing","out_for_delivery","delivered"];

export default function PedidosPage() {
  return <AdminGate title="Pedidos">{(token) => <PedidosInner token={token} />}</AdminGate>;
}

function PedidosInner({ token }: { token: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  async function load() { const r = await panelApi<{ orders: Order[] }>("/api/orders"); setOrders(r.orders); }
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, []);

  async function setStatus(id: string, status: string) {
    try { await panelApi(`/api/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }, token); setMsg(`Pedido atualizado para ${ORDER_STATUS[status] || status}.`); await load(); }
    catch (err: any) { setMsg("Erro: " + err.message); }
  }

  return (
    <div>
      <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Pedidos</h1>
      <p style={{ color: "#4e5d53", fontSize: 13, marginTop: 0 }}>Acompanhe e avance o status das entregas.</p>
      {msg && <div style={{ background: "#e4f3ea", color: "#0e4a2f", borderRadius: 9, padding: "9px 13px", fontSize: 13, marginBottom: 12 }}>{msg}</div>}
      <div style={cardStyle}>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid #dce4de", fontWeight: 700, fontSize: 14 }}>Pedidos ({orders.length})</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr style={{ background: "#f5f7f5" }}>{["Código","Cliente / Endereço","Itens","Total","Pagamento","Status","Ação"].map(h=><th key={h} style={thStyle}>{h}</th>)}</tr></thead>
            <tbody>
              {orders.map(o => {
                const next = STATUS_FLOW[STATUS_FLOW.indexOf(o.status) + 1];
                return (
                  <tr key={o.id}>
                    <td style={tdStyle}><strong>#{o.code}</strong><div style={{ fontSize: 11, color: "#76847a" }}>{new Date(o.createdAt).toLocaleString("pt-BR")}</div></td>
                    <td style={tdStyle}><strong>{o.customerName}</strong><div style={{ fontSize: 11, color: "#76847a" }}>{o.address || o.neighborhood}</div></td>
                    <td style={tdStyle}>{o.items.map(i=>`${i.qty}x ${i.name}`).join(", ")}</td>
                    <td style={{ ...tdStyle, fontWeight: 700 }}>{centsToBrl(o.totalBrlCents)}</td>
                    <td style={tdStyle}>{o.payMode === "brl_wallet" ? "Saldo R$" : o.payMode === "fagulha_faisca" ? "Fagulha/Faísca" : "PIX"}</td>
                    <td style={tdStyle}><span style={{ background: o.status==="delivered"?"#e4f3ea":"#fff1e6", color: o.status==="delivered"?"#0e4a2f":"#a8400a", padding:"3px 9px", borderRadius:99, fontSize:11, fontWeight:700 }}>{ORDER_STATUS[o.status]||o.status}</span></td>
                    <td style={tdStyle}>
                      {next ? <button style={btnGhost} onClick={() => setStatus(o.id, next)}>Marcar: {ORDER_STATUS[next]}</button> : <span style={{ color: "#76847a", fontSize: 12 }}>Concluído</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
