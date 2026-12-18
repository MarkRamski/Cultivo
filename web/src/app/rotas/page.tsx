"use client";
import { useEffect, useState } from "react";
import { AdminGate, cardStyle, thStyle, tdStyle, btnPrimary, inputStyle } from "../../components/AdminGate";
import { panelApi, centsToBrl, ORDER_STATUS } from "../../lib/panelApi";

type Order = { id: string; code: string; customerName: string; address: string; neighborhood: string; status: string; totalBrlCents: number };
type Route = { id: string; title: string; driver: string; status: string; stopOrderIds: string[] };

export default function RotasPage() {
  return <AdminGate title="Rotas">{(token) => <RotasInner token={token} />}</AdminGate>;
}

function RotasInner({ token }: { token: string }) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", driver: "" });
  const [selected, setSelected] = useState<string[]>([]);

  async function load() {
    const [r, o] = await Promise.all([panelApi<{ routes: Route[] }>("/api/routes"), panelApi<{ orders: Order[] }>("/api/orders")]);
    setRoutes(r.routes); setOrders(o.orders);
  }
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, []);

  function toggleOrder(id: string) { setSelected(s => s.includes(id) ? s.filter(x=>x!==id) : [...s, id]); }

  async function create(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    try {
      await panelApi("/api/routes", { method: "POST", body: JSON.stringify({ title: form.title, driver: form.driver, status: "planned", stopOrderIds: selected }) }, token);
      setMsg("Rota criada."); setForm({ title:"", driver:"" }); setSelected([]); await load();
    } catch (err: any) { setMsg("Erro: " + err.message); }
  }

  const openOrders = orders.filter(o => o.status !== "delivered" && o.status !== "canceled");

  return (
    <div>
      <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Rotas</h1>
      <p style={{ color: "#4e5d53", fontSize: 13, marginTop: 0 }}>Monte as paradas de entrega (ordem = ordem de seleção).</p>
      {msg && <div style={{ background: "#e4f3ea", color: "#0e4a2f", borderRadius: 9, padding: "9px 13px", fontSize: 13, marginBottom: 12 }}>{msg}</div>}

      <div style={{ ...cardStyle, padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>Nova rota</div>
        <form onSubmit={create}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            <label style={{ fontSize: 12 }}>Título<input style={inputStyle} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Rota Sábado — Manhã" required /></label>
            <label style={{ fontSize: 12 }}>Entregador<input style={inputStyle} value={form.driver} onChange={e=>setForm({...form,driver:e.target.value})} placeholder="Nome do entregador" /></label>
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Paradas (pedidos em aberto)</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom: 12 }}>
            {openOrders.map(o => {
              const on = selected.includes(o.id);
              return <button type="button" key={o.id} onClick={()=>toggleOrder(o.id)} style={{ padding:"6px 10px", borderRadius:9, border:`1px solid ${on?"#0e4a2f":"#cfdad3"}`, background:on?"#e4f3ea":"#fff", fontSize:12, cursor:"pointer" }}>
                {on ? `${selected.indexOf(o.id)+1}. ` : ""}#{o.code} · {o.customerName} ({o.neighborhood})
              </button>;
            })}
            {openOrders.length===0 && <span style={{ color:"#76847a", fontSize:12 }}>Nenhum pedido em aberto.</span>}
          </div>
          <button type="submit" style={btnPrimary}>Criar rota</button>
        </form>
      </div>

      <div style={cardStyle}>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid #dce4de", fontWeight: 700, fontSize: 14 }}>Rotas ({routes.length})</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr style={{ background: "#f5f7f5" }}>{["Rota","Entregador","Paradas","Status"].map(h=><th key={h} style={thStyle}>{h}</th>)}</tr></thead>
          <tbody>{routes.map(r => (
            <tr key={r.id}>
              <td style={tdStyle}><strong>{r.title}</strong></td>
              <td style={tdStyle}>{r.driver || "—"}</td>
              <td style={tdStyle}>{r.stopOrderIds.length ? r.stopOrderIds.map(id => { const o=orders.find(x=>x.id===id); return o?`#${o.code}`:id; }).join(" → ") : "—"}</td>
              <td style={tdStyle}><span style={{ background:"#e4f3ea", color:"#0e4a2f", padding:"3px 9px", borderRadius:99, fontSize:11, fontWeight:700 }}>{r.status}</span></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
