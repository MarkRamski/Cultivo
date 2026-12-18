"use client";
import { useState } from "react";
import { usePanelAuth } from "../lib/usePanelAuth";

export function AdminGate({ children, title }: { children: (token: string) => React.ReactNode; title: string }) {
  const { token, ready, login, logout } = usePanelAuth();
  const [email, setEmail] = useState("contato@cultivo.org");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!ready) return <p style={{ color: "#76847a" }}>Carregando…</p>;
  if (!token) {
    return (
      <div style={{ maxWidth: 420, margin: "40px auto" }}>
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #dce4de", padding: 24 }}>
          <h1 style={{ fontSize: 20, margin: "0 0 6px" }}>{title}</h1>
          <p style={{ color: "#4e5d53", fontSize: 13, marginTop: 0 }}>Entre com uma conta de <strong>Administrador</strong>.</p>
          <form onSubmit={async (e) => { e.preventDefault(); setLoading(true); setError(null); try { await login(email, password); } catch (err: any) { setError(err.message); } finally { setLoading(false); } }}>
            <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>E-mail</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} />
            <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>Senha</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="cultivo123" required style={inputStyle} />
            {error && <div style={{ background: "#fdecec", color: "#a32020", borderRadius: 8, padding: "8px 10px", fontSize: 12.5, marginBottom: 12 }}>{error}</div>}
            <button type="submit" disabled={loading} style={{ width: "100%", padding: "11px", borderRadius: 9, border: "none", background: "#0e4a2f", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>{loading ? "Entrando…" : "Entrar"}</button>
          </form>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
        <button onClick={logout} style={{ padding: "7px 12px", borderRadius: 9, border: "1px solid #cfdad3", background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Sair da conta admin</button>
      </div>
      {children(token)}
    </div>
  );
}

export const inputStyle: React.CSSProperties = { width: "100%", padding: "9px 11px", borderRadius: 9, border: "1px solid #cfdad3", fontSize: 14, marginBottom: 12, boxSizing: "border-box" };
export const cardStyle: React.CSSProperties = { background: "#fff", borderRadius: 14, border: "1px solid #dce4de", overflow: "hidden", marginBottom: 20 };
export const thStyle: React.CSSProperties = { padding: "10px 14px", textAlign: "left", fontSize: 11, textTransform: "uppercase", color: "#76847a", fontWeight: 600 };
export const tdStyle: React.CSSProperties = { padding: "11px 14px", fontSize: 13, borderBottom: "1px solid #f0f4f1" };
export const btnPrimary: React.CSSProperties = { padding: "9px 14px", borderRadius: 9, border: "none", background: "#0e4a2f", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" };
export const btnGhost: React.CSSProperties = { padding: "7px 12px", borderRadius: 9, border: "1px solid #cfdad3", background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" };
