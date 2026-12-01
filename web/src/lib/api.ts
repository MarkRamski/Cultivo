// Camada de acesso à Cultivo API — usada pelo Painel Web (Next.js)
const API_URL = process.env.CULTIVO_API_URL || "http://localhost:3001";

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    next: { revalidate: 0 }, // Sem cache: dados sempre frescos no painel de gestão
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Erro ${res.status}`);
  return json as T;
}

export const centsToBrl = (cents: number) => "R$ " + (cents / 100).toFixed(2).replace(".", ",");
