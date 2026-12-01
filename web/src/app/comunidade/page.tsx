// Página "Acessos & Comunidade" — Painel Web Cultivo
// Gestão de papéis múltiplos (Cliente, Colunista, Entregador, Admin) + feed
// da Comunidade. A API exige sessão de Admin para mudar papéis, então a tela
// pede login uma vez e guarda o token da sessão no navegador.

"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_CULTIVO_API_URL || "http://localhost:3001";

const ROLES = [
  { id: "customer", label: "Cliente" },
  { id: "columnist", label: "Colunista" },
  { id: "driver", label: "Entregador" },
  { id: "admin", label: "Admin" },
];

type User = {
  id: string;
  name: string;
  email: string;
  handle?: string;
  role: string;
  roles?: string[];
  fagulhas?: number;
  faiscas?: number;
};

type Post = {
  id: string;
  authorName: string;
  category: string;
  title: string;
  body: string;
  createdAt: string;
};

async function api<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Erro ${res.status}`);
  return json as T;
}

export default function AcessosPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState("contato@cultivo.org");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Sessão guardada no navegador
  useEffect(() => {
    const stored = window.localStorage.getItem("cultivo_panel_token");
    if (stored) setToken(stored);
  }, []);

  async function load() {
    const [u, c] = await Promise.all([
      api<{ users: User[] }>("/api/users"),
      api<{ posts: Post[] }>("/api/community/posts"),
    ]);
    setUsers(u.users || []);
    setPosts(c.posts || []);
  }

  useEffect(() => {
    load().catch(() => setFeedback("Não foi possível carregar os dados da API."));
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await api<{ token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      window.localStorage.setItem("cultivo_panel_token", res.token);
      setToken(res.token);
    } catch (err: any) {
      setLoginError(err.message || "Falha no login.");
    } finally {
      setLoggingIn(false);
    }
  }

  function logout() {
    window.localStorage.removeItem("cultivo_panel_token");
    setToken(null);
  }

  // Alterna um papel na lista otimista do usuário e salva via API
  async function toggleRole(user: User, roleId: string) {
    if (!token || savingId) return;
    const current = user.roles?.length ? user.roles : [user.role];
    const next = current.includes(roleId)
      ? current.filter((r) => r !== roleId)
      : [...current, roleId];
    if (next.length === 0) {
      setFeedback("O participante precisa de ao menos um papel.");
      return;
    }
    setSavingId(user.id);
    setFeedback(null);
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, roles: next } : u)));
    try {
      await api(`/api/users/${user.id}/roles`, {
        method: "PATCH",
        body: JSON.stringify({ roles: next }),
      }, token);
      setFeedback(`Papéis de ${user.name} atualizados.`);
    } catch (err: any) {
      setFeedback(`Erro ao salvar: ${err.message}`);
      await load(); // reverte pelo estado real da API
    } finally {
      setSavingId(null);
    }
  }

  if (!token) {
    return (
      <div style={{ maxWidth: 420, margin: "40px auto" }}>
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #dce4de", padding: 24 }}>
          <h1 style={{ fontSize: 20, margin: "0 0 6px" }}>Acessos & Comunidade</h1>
          <p style={{ color: "#4e5d53", fontSize: 13, marginTop: 0 }}>
            Entre com uma conta de <strong>Administrador</strong> para gerenciar papéis.
          </p>
          <form onSubmit={handleLogin}>
            <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: "100%", padding: "9px 11px", borderRadius: 9, border: "1px solid #cfdad3", fontSize: 14, marginBottom: 12, boxSizing: "border-box" }}
              required
            />
            <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="cultivo123"
              style={{ width: "100%", padding: "9px 11px", borderRadius: 9, border: "1px solid #cfdad3", fontSize: 14, marginBottom: 14, boxSizing: "border-box" }}
              required
            />
            {loginError && (
              <div style={{ background: "#fdecec", color: "#a32020", borderRadius: 8, padding: "8px 10px", fontSize: 12.5, marginBottom: 12 }}>
                {loginError}
              </div>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              style={{ width: "100%", padding: "11px", borderRadius: 9, border: "none", background: "#0e4a2f", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", opacity: loggingIn ? 0.7 : 1 }}
            >
              {loggingIn ? "Entrando…" : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, margin: 0 }}>Acessos & Comunidade</h1>
          <p style={{ color: "#4e5d53", fontSize: 13, marginTop: 4 }}>
            Marque os papéis de cada participante — um mesmo usuário pode ser, por exemplo, Colunista <em>e</em> Cliente.
          </p>
        </div>
        <button
          onClick={logout}
          style={{ padding: "8px 14px", borderRadius: 9, border: "1px solid #cfdad3", background: "#fff", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
        >
          Sair da conta admin
        </button>
      </div>

      {feedback && (
        <div style={{ background: "#e4f3ea", color: "#0e4a2f", borderRadius: 9, padding: "9px 13px", fontSize: 13, marginBottom: 16 }}>
          {feedback}
        </div>
      )}

      {/* Gestão de papéis */}
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #dce4de", overflow: "hidden", marginBottom: 20 }}>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid #dce4de", fontWeight: 700, fontSize: 14 }}>
          Papéis dos Participantes
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f5f7f5" }}>
                {["Participante", "Papéis", "Moeda Solidária", "Situação"].map((h) => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, textTransform: "uppercase", color: "#76847a", fontWeight: 600 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const current = u.roles?.length ? u.roles : [u.role];
                return (
                  <tr key={u.id} style={{ borderBottom: "1px solid #f0f4f1", opacity: savingId === u.id ? 0.6 : 1 }}>
                    <td style={{ padding: "11px 14px" }}>
                      <strong>{u.name}</strong>
                      <div style={{ fontSize: 11, color: "#76847a" }}>{u.email}{u.handle ? ` · ${u.handle}` : ""}</div>
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {ROLES.map((r) => {
                          const checked = current.includes(r.id);
                          return (
                            <label
                              key={r.id}
                              style={{
                                display: "inline-flex", alignItems: "center", gap: 6,
                                border: `1px solid ${checked ? "#0e4a2f" : "#cfdad3"}`,
                                background: checked ? "#e4f3ea" : "#fff",
                                color: checked ? "#0e4a2f" : "#4e5d53",
                                borderRadius: 99, padding: "5px 11px", fontSize: 12, fontWeight: 600,
                                cursor: "pointer", userSelect: "none",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleRole(u, r.id)}
                                disabled={savingId === u.id}
                                style={{ accentColor: "#0e4a2f", margin: 0 }}
                              />
                              {r.label}
                            </label>
                          );
                        })}
                      </div>
                    </td>
                    <td style={{ padding: "11px 14px", whiteSpace: "nowrap" }}>
                      {u.fagulhas ?? 0} Fag · {u.faiscas ?? 0} Faís
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      <span style={{ background: "#e4f3ea", color: "#0e4a2f", padding: "3px 9px", borderRadius: 99, fontSize: 11, fontWeight: 700 }}>
                        {savingId === u.id ? "salvando…" : current.join(" + ")}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feed da Comunidade */}
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #dce4de", overflow: "hidden" }}>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid #dce4de", fontWeight: 700, fontSize: 14 }}>
          Comunidade ({posts.length} publicações)
        </div>
        {posts.length === 0 ? (
          <p style={{ padding: "16px", color: "#76847a", fontSize: 13, margin: 0 }}>Nenhuma publicação.</p>
        ) : (
          posts.map((p) => (
            <div key={p.id} style={{ padding: "13px 16px", borderBottom: "1px solid #f0f4f1" }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                <span style={{ background: "#f0f4f1", color: "#4e5d53", padding: "2px 8px", borderRadius: 99, fontSize: 10.5, fontWeight: 700 }}>
                  {p.category}
                </span>
                <strong style={{ fontSize: 13 }}>{p.authorName}</strong>
                <span style={{ fontSize: 11, color: "#76847a" }}>
                  {new Date(p.createdAt).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>{p.title}</div>
              <p style={{ fontSize: 13, color: "#4e5d53", margin: "4px 0 0", lineHeight: 1.5 }}>{p.body}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
