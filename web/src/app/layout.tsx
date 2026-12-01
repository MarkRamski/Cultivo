import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cultivo — Painel de Gestão",
  description: "Painel administrativo do Projeto Cultivo: produtos, pedidos, rotas e moeda solidária.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body style={{ margin: 0, padding: 0, fontFamily: "Inter, Segoe UI, system-ui, sans-serif", background: "#ecefed" }}>
        <nav style={{ background: "#0e4a2f", padding: "0 24px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ background: "#156c44", width: 32, height: 32, borderRadius: 9, display: "grid", placeItems: "center", fontSize: 17, color: "#fff" }}>🌱</span>
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Cultivo</span>
            <span style={{ color: "#9bb5a5", fontSize: 11, background: "rgba(255,255,255,0.08)", padding: "3px 8px", borderRadius: 99 }}>Painel de Gestão</span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {[
              { href: "/", label: "Visão Geral" },
              { href: "/produtos", label: "Produtos" },
              { href: "/pedidos", label: "Pedidos" },
              { href: "/carteiras", label: "Carteiras" },
              { href: "/comunidade", label: "Acessos & Comunidade" },
              { href: "/rotas", label: "Rotas" },
            ].map((link) => (
              <a key={link.href} href={link.href}
                style={{ color: "#c8dcd0", fontWeight: 600, fontSize: 12.5, textDecoration: "none", padding: "6px 11px", borderRadius: 9 }}
              >{link.label}</a>
            ))}
          </div>
        </nav>
        <main style={{ maxWidth: 1400, margin: "0 auto", padding: "24px 24px" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
