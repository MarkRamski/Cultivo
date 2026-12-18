"use client";
import { useEffect, useState } from "react";
import { AdminGate, cardStyle, thStyle, tdStyle, btnPrimary, btnGhost, inputStyle } from "../../components/AdminGate";
import { panelApi, centsToBrl } from "../../lib/panelApi";

type Product = { id: string; name: string; category: string; emoji: string; unit: string; priceBrlCents: number; priceFaiscas: number; stock: number; available: boolean; isBasket: boolean };

export default function ProdutosPage() {
  return <AdminGate title="Produtos">{(token) => <ProdutosInner token={token} />}</AdminGate>;
}

function ProdutosInner({ token }: { token: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", category: "Hortaliças", emoji: "🥬", unit: "unidade", priceBrl: "", priceFaiscas: "1", stock: "10" });
  const [saving, setSaving] = useState(false);

  async function load() {
    const r = await panelApi<{ products: Product[] }>("/api/products");
    setProducts(r.products);
  }
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setMsg(null);
    try {
      const priceBrlCents = Math.round(parseFloat(form.priceBrl.replace(",", ".")) * 100);
      await panelApi("/api/products", { method: "POST", body: JSON.stringify({ name: form.name, category: form.category, emoji: form.emoji, unit: form.unit, priceBrlCents, priceFaiscas: Number(form.priceFaiscas), stock: Number(form.stock) }) }, token);
      setForm({ name: "", category: "Hortaliças", emoji: "🥬", unit: "unidade", priceBrl: "", priceFaiscas: "1", stock: "10" });
      setMsg("Produto criado."); await load();
    } catch (err: any) { setMsg("Erro: " + err.message); } finally { setSaving(false); }
  }

  async function toggle(p: Product) {
    try { await panelApi(`/api/products/${p.id}`, { method: "PATCH", body: JSON.stringify({ available: !p.available }) }, token); await load(); }
    catch (err: any) { setMsg("Erro: " + err.message); }
  }
  async function changeStock(p: Product, delta: number) {
    try { await panelApi(`/api/products/${p.id}`, { method: "PATCH", body: JSON.stringify({ stock: Math.max(0, p.stock + delta) }) }, token); await load(); }
    catch (err: any) { setMsg("Erro: " + err.message); }
  }

  return (
    <div>
      <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Produtos</h1>
      <p style={{ color: "#4e5d53", fontSize: 13, marginTop: 0 }}>Cadastre e gerencie o catálogo da colheita.</p>
      {msg && <div style={{ background: "#e4f3ea", color: "#0e4a2f", borderRadius: 9, padding: "9px 13px", fontSize: 13, marginBottom: 12 }}>{msg}</div>}

      <div style={{ ...cardStyle, padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>Novo produto</div>
        <form onSubmit={create} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10 }}>
          <label style={{ fontSize: 12 }}>Nome<input style={inputStyle} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></label>
          <label style={{ fontSize: 12 }}>Categoria<select style={inputStyle} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Hortaliças","Frutas","Leguminosas","Cestas"].map(c=><option key={c}>{c}</option>)}</select></label>
          <label style={{ fontSize: 12 }}>Emoji<input style={inputStyle} value={form.emoji} onChange={e=>setForm({...form,emoji:e.target.value})} /></label>
          <label style={{ fontSize: 12 }}>Unidade<input style={inputStyle} value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})} /></label>
          <label style={{ fontSize: 12 }}>Preço (R$)<input style={inputStyle} value={form.priceBrl} onChange={e=>setForm({...form,priceBrl:e.target.value})} placeholder="5,50" required /></label>
          <label style={{ fontSize: 12 }}>Faíscas<input style={inputStyle} type="number" value={form.priceFaiscas} onChange={e=>setForm({...form,priceFaiscas:e.target.value})} /></label>
          <label style={{ fontSize: 12 }}>Estoque<input style={inputStyle} type="number" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} /></label>
          <div style={{ display: "flex", alignItems: "flex-end" }}><button type="submit" disabled={saving} style={btnPrimary}>{saving?"Salvando…":"Cadastrar"}</button></div>
        </form>
      </div>

      <div style={cardStyle}>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid #dce4de", fontWeight: 700, fontSize: 14 }}>Catálogo ({products.length})</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr style={{ background: "#f5f7f5" }}>{["Produto","Categoria","Preço","Estoque","Status","Ações"].map(h=><th key={h} style={thStyle}>{h}</th>)}</tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td style={tdStyle}><strong>{p.emoji} {p.name}</strong><div style={{ fontSize: 11, color: "#76847a" }}>{p.unit}</div></td>
                  <td style={tdStyle}>{p.category}</td>
                  <td style={{ ...tdStyle, fontWeight: 700 }}>{centsToBrl(p.priceBrlCents)}</td>
                  <td style={tdStyle}>
                    <button style={btnGhost} onClick={() => changeStock(p,-1)}>-</button>
                    <span style={{ margin: "0 8px", fontWeight: 700 }}>{p.stock}</span>
                    <button style={btnGhost} onClick={() => changeStock(p,1)}>+</button>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ background: p.available?"#e4f3ea":"#fdecec", color: p.available?"#0e4a2f":"#a32020", padding: "3px 9px", borderRadius: 99, fontSize: 11, fontWeight: 700 }}>{p.available?"Disponível":"Indisponível"}</span>
                  </td>
                  <td style={tdStyle}><button style={btnGhost} onClick={() => toggle(p)}>{p.available?"Desativar":"Ativar"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
