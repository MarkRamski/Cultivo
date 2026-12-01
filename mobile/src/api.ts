// Conexão centralizada com a Cultivo API — usada por toda a camada mobile.
// Prioridade:
//   1. EXPO_PUBLIC_API_URL (arquivo .env — ver .env.example)
//   2. extra.apiUrl do app.json (expo-constants)
//   3. IP local de desenvolvimento (emulador Android → localhost do host)
//
// Para trocar de máquina/rede: edite .env e reinicie com `npx expo start -c`.

import Constants from "expo-constants";

const fromEnv =
  typeof process !== "undefined" && process.env.EXPO_PUBLIC_API_URL
    ? process.env.EXPO_PUBLIC_API_URL
    : undefined;

const fromConfig = (Constants.expoConfig?.extra as any)?.apiUrl as string | undefined;

const API_URL = fromEnv || fromConfig || "http://192.168.0.22:3001";

export class ApiError extends Error {
  constructor(message, public status: number) {
    super(message);
    this.name = "ApiError";
  }
}

// --- Sessão ---
// O token é enviado em todas as requisições; a API valida quando presente.
let sessionToken: string | null = null;

export function setSessionToken(token: string | null) {
  sessionToken = token;
}

export function getSessionToken() {
  return sessionToken;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
      ...(options.headers || {}),
    },
  });
  const json = await res.json();
  if (!res.ok) throw new ApiError(json.error || "Erro na API", res.status);
  return json as T;
}

// --- Autenticação ---
export type SessionUser = {
  id: string;
  name: string;
  email: string;
  handle?: string;
  role: string;
  /** Papéis do participante (ex.: ["columnist","customer"]) */
  roles?: string[];
  neighborhood?: string;
  address?: string;
  notificationsEnabled?: boolean;
  brlBalanceCents?: number;
  fagulhas?: number;
  faiscas?: number;
};

export const login = (email: string, password: string) =>
  request<{ user: SessionUser; token: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const register = (body: {
  name: string;
  email: string;
  password: string;
  neighborhood?: string;
  address?: string;
}) =>
  request<{ user: SessionUser; token: string }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const me = () => request<{ user: SessionUser }>("/api/auth/me");

export const logout = () => request("/api/auth/logout", { method: "POST" });

export const updateProfile = (userId: string, patch: Record<string, unknown>) =>
  request<{ user: SessionUser }>(`/api/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });

// --- Auth & Usuários ---
export const registerCustomer = (body: {
  name: string;
  email: string;
  neighborhood?: string;
  address?: string;
  notificationsEnabled?: boolean;
}) => request("/api/auth/register", { method: "POST", body: JSON.stringify(body) });

export const listUsers = () => request("/api/users");

export const setUserRole = (userId: string, role: string) =>
  request(`/api/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });

// --- Carteira ---
export const getWallet = (userId: string) =>
  request<{
    brlBalanceCents: number;
    fagulhas: number;
    faiscas: number;
    ledger: any[];
  }>(`/api/wallet/${userId}`);

export const depositBrl = (userId: string, amountCents: number) =>
  request("/api/wallet/deposit", {
    method: "POST",
    body: JSON.stringify({ userId, amountCents }),
  });

export const issueSolidary = (body: {
  userId: string;
  unit: "fagulha" | "faisca";
  amount: number;
  reason: string;
  description?: string;
}) => request("/api/wallet/issue", { method: "POST", body: JSON.stringify(body) });

export const transferSolidary = (body: {
  fromUserId: string;
  toUserId: string;
  unit: "fagulha" | "faisca";
  amount: number;
  note?: string;
}) => request("/api/wallet/transfer", { method: "POST", body: JSON.stringify(body) });

// --- Produtos ---
export const listProducts = () => request("/api/products");

export const createProduct = (body: {
  name: string;
  category: string;
  unit: string;
  priceBrlCents: number;
  priceFaiscas?: number;
  stock?: number;
  emoji?: string;
}) => request("/api/products", { method: "POST", body: JSON.stringify(body) });

export const updateProduct = (id: string, patch: { available?: boolean; stock?: number; priceBrlCents?: number }) =>
  request(`/api/products/${id}`, { method: "PATCH", body: JSON.stringify(patch) });

// --- Pedidos ---
export const listOrders = () => request("/api/orders");

export const createOrder = (body: {
  userId: string;
  items: { productId: string; qty: number }[];
  payMode?: "brl_wallet" | "pix_manual" | "fagulha_faisca" | "hybrid";
}) => request("/api/orders", { method: "POST", body: JSON.stringify(body) });

export const updateOrderStatus = (orderId: string, status: string) =>
  request(`/api/orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

// --- Comunidade ---
export const listPosts = () => request("/api/community/posts");

export const createPost = (body: { authorId: string; category: string; title: string; body: string }) =>
  request("/api/community/posts", { method: "POST", body: JSON.stringify(body) });

export const addComment = (postId: string, authorId: string, text: string) =>
  request(`/api/community/posts/${postId}/comments`, {
    method: "POST",
    body: JSON.stringify({ authorId, body: text }),
  });

// --- Notificações ---
export const getNotifications = (userId: string) =>
  request<{ notifications: any[] }>(`/api/notifications/${userId}`);

export const markNotificationsRead = (userId: string) =>
  request(`/api/notifications/${userId}/read`, { method: "POST" });

// --- Papéis (múltiplos por usuário) ---
export const setUserRoles = (userId: string, roles: string[]) =>
  request<{ user: SessionUser }>(`/api/users/${userId}/roles`, {
    method: "PATCH",
    body: JSON.stringify({ roles }),
  });

// Helpers
export const centsToBrl = (cents: number) =>
  "R$ " + (cents / 100).toFixed(2).replace(".", ",");
