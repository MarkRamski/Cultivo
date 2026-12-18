export const API_URL = process.env.NEXT_PUBLIC_CULTIVO_API_URL || "http://localhost:3001";

export async function panelApi<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as any).error || `Erro ${res.status}`);
  return json as T;
}

export const centsToBrl = (cents: number) => "R$ " + (Number(cents || 0) / 100).toFixed(2).replace(".", ",");

export const ORDER_STATUS: Record<string, string> = {
  confirmed: "Confirmado",
  preparing: "Separando",
  out_for_delivery: "Saiu p/ entrega",
  delivered: "Entregue",
  canceled: "Cancelado",
};
