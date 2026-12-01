// Sacola de compras — compartilhada entre Mercado, Início, Detalhe e Cesta.
//
// O pedido só é criado no servidor quando o usuário confirma na tela /cesta
// (POST /api/orders), que valida saldo e estoque. Aqui guardamos só o rascunho.

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

export type CartProduct = {
  id: string;
  name: string;
  emoji?: string;
  unit?: string;
  priceBrlCents: number;
  priceFagulhas: number;
  priceFaiscas: number;
  isBasket?: boolean;
  stock?: number;
};

export type CartLine = { product: CartProduct; qty: number };

type CartContextValue = {
  lines: CartLine[];
  /** Quantidade total de itens na sacola (para o badge) */
  count: number;
  /** Soma dos preços em R$ da sacola */
  totalBrlCents: number;
  add: (product: CartProduct, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const add = useCallback((product: CartProduct, qty = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.product.id === product.id);
      if (found) {
        return prev.map((l) =>
          l.product.id === product.id ? { ...l, qty: l.qty + qty } : l
        );
      }
      return [...prev, { product, qty }];
    });
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.product.id !== productId)
        : prev.map((l) => (l.product.id === productId ? { ...l, qty } : l))
    );
  }, []);

  const remove = useCallback((productId: string) => {
    setLines((prev) => prev.filter((l) => l.product.id !== productId));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const totalBrlCents = lines.reduce(
      (s, l) => s + l.product.priceBrlCents * l.qty,
      0
    );
    return { lines, count, totalBrlCents, add, setQty, remove, clear };
  }, [lines, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart precisa estar dentro de <CartProvider>.");
  return ctx;
}
