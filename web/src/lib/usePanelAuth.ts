"use client";
import { useEffect, useState } from "react";
import { panelApi } from "./panelApi";

export function usePanelAuth() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setToken(window.localStorage.getItem("cultivo_panel_token"));
    setReady(true);
  }, []);
  async function login(email: string, password: string) {
    const res = await panelApi<{ token: string }>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    window.localStorage.setItem("cultivo_panel_token", res.token);
    setToken(res.token);
    return res;
  }
  function logout() {
    window.localStorage.removeItem("cultivo_panel_token");
    setToken(null);
  }
  return { token, ready, login, logout };
}
