// Layout de navegação por abas — Expo Router (file-based routing)
// Este arquivo é o ponto de entrada do app após autenticação.
// Cada arquivo dentro de (tabs)/ vira uma aba automaticamente.
//
// Estrutura das abas:
//   index.tsx      → Início (Home com carteira e colheita da semana)
//   mercado.tsx    → Mercado (catálogo de alimentos)
//   carteira.tsx   → Carteira (R$ + Fagulhas & Faíscas)
//   comunidade.tsx → Comunidade (colunas, projetos, comentários)
//   pedidos.tsx    → Meus Pedidos

import { Tabs } from "expo-router";
import { Colors } from "../../src/theme";
import { Icon, IconName } from "../../src/components/Icon";

// Ícones sóbrios (traço fino) — mesmos SVGs do protótipo.
// React Navigation injeta a cor ativa/inativa em `color`.
const TAB_ICONS: Record<string, IconName> = {
  index: "home",
  mercado: "market",
  carteira: "wallet",
  comunidade: "community",
  pedidos: "orders",
};

function tabIcon(route: keyof typeof TAB_ICONS) {
  return function TabIcon({ color }: { color: string }) {
    return <Icon name={TAB_ICONS[route]} color={color} size={21} />;
  };
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.greenMain,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.border,
          height: 62,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Início", tabBarIcon: tabIcon("index") }}
      />
      <Tabs.Screen
        name="mercado"
        options={{ title: "Mercado", tabBarIcon: tabIcon("mercado") }}
      />
      <Tabs.Screen
        name="carteira"
        options={{ title: "Carteira", tabBarIcon: tabIcon("carteira") }}
      />
      <Tabs.Screen
        name="comunidade"
        options={{ title: "Comunidade", tabBarIcon: tabIcon("comunidade") }}
      />
      <Tabs.Screen
        name="pedidos"
        options={{ title: "Pedidos", tabBarIcon: tabIcon("pedidos") }}
      />
    </Tabs>
  );
}
