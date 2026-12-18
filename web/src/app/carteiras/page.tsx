"use client";
import { useEffect, useState } from "react";
import { AdminGate, cardStyle, thStyle, tdStyle, btnPrimary, inputStyle } from "../../components/AdminGate";
import { panelApi, centsToBrl } from "../../lib/panelApi";

type User = { id: string; name: string; email: string; brlBalanceCents: number; fagulhas: number; faiscas: number };

export default function CarteirasPage() {
  return <AdminGate title="Carteiras">{(token) => <CarteirasInner token={token} />}</AdminGate>;
}

function CarteirasInner({ token }: { token: string }) {
  const [users, setUsers] = useState<User[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({ userId: "", kind: "brl", amount: "", reason: "Reconhecimento Cultivo" });
  const [saving, setSaving] = useState(false);

  async function load() { const r = await panelApi<{ users: User[] }>("/api/users"); setUsers(r.users); if (!form.userId && r.users[0]) setForm(f=>({...f,userId:r.users[0].id})); }
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setMsg(null);
    try {
      if (form.kind === "brl") {
        const cents = Math.round(parseFloat(form.amount.replace(",",".")) * 100);
        await panelApi("/api/wallet/deposit", { method: "POST", body: JSON.stringify({ userId: form.userId, amountCents: cents }) }, token);
        setMsg("Recarga em Reais registrada.");
      } else {
        const unit = form.kind; // fagulha | faisca
        await panelApi("/api/wallet/issue", { method: "POST", body: JSON.stringify({ userId: form.userId, unit, amount: Number(form.amount), reason: form.reason }) }, token);
        setMsg(`+${form.amount} ${unit}(s) emitida(s).`);
      }
      setForm(f=>({...f, amount:""})); await load();
    } catch (err: any) { setMsg("Erro: " + err.message); } finally { setSaving(false); }
  }

  return (
    <div>
      <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Carteiras</h1>
      <p style={{ color: "#4e5d53", fontSize: 13, marginTop: 0 }}>Saldos e emissão manual (Reais / Fagulhas / Faíscas).</p>
      {msg && <div style={{ background: "#e4f3ea", color: "#0e4a2f", borderRadius: 9, padding: "9px 13px", fontSize: 13, marginBottom: 12 }}>{msg}</div>}

      <div style={{ ...cardStyle, padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>Lançar crédito</div>
        <form onSubmit={submit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10 }}>
          <label style={{ fontSize: 12 }}>Participante<select style={inputStyle} value={form.userId} onChange={e=>setForm({...form,userId:e.target.value})}>{users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
          <label style={{ fontSize: 12 }}>Tipo<select style={inputStyle} value={form.kind} onChange={e=>setForm({...form,kind:e.target.value})}><option value="brl">Reais (R$)</option><option value="fagulha">Fagulha</option><option value="faisca">Faísca</option></select></label>
          <label style={{ fontSize: 12 }}>{form.kind==="brl"?"Valor (R$)":"Quantidade"}<input style={inputStyle} value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder={form.kind==="brl"?"50,00":"5"} required /></label>
          <label style={{ fontSize: 12 }}>Motivo<input style={inputStyle} value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} /></label>
          <div style={{ display:"flex", alignItems:"flex-end" }}><button type="submit" disabled={saving} style={btnPrimary}>{saving?"Salvando…":"Lançar"}</button></div>
        </form>
      </div>

      <div style={cardStyle}>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid #dce4de", fontWeight: 700, fontSize: 14 }}>Saldos</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr style={{ background: "#f5f7f5" }}>{["Participante","Reais (R$)","Fagulhas","Faíscas"].map(h=><th key={h} style={thStyle}>{h}</th>)}</tr></thead>
          <tbody>{users.map(u => (
            <tr key={u.id}>
              <td style={tdStyle}><strong>{u.name}</strong><div style={{ fontSize:11, color:"#76847a" }}>{u.email}</div></td>
              <td style={{ ...tdStyle, fontWeight: 700 }}>{centsToBrl(u.brlBalanceCents)}</td>
              <td style={tdStyle}>{u.fagulhas}</td>
              <td style={tdStyle}>{u.faiscas}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
