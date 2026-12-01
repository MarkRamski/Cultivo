// Layout raiz — Expo Router
// Responsável por: envolver o app no AuthProvider e bloquear o acesso às telas
// enquanto não houver sessão (usuário é levado para /login).

import React, { useEffect } from "react";
import { View } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider, useAuth } from "../src/auth";
import { CartProvider } from "../src/cart";
import { Colors } from "../src/theme";

function RootNavigator() {
  const { user, ready } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    const onLogin = segments[0] === "login";
    if (!user && !onLogin) router.replace("/login");
    else if (user && onLogin) router.replace("/");
  }, [ready, user, segments, router]);

  // Segura a tela com a cor do splash enquanto a sessão salva é carregada
  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: Colors.greenDeep }} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" />
      <Stack.Screen name="perfil" />
      <Stack.Screen name="cesta" />
      <Stack.Screen name="notificacoes" />
      <Stack.Screen name="publicar" />
      <Stack.Screen name="mercado/[id]" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <CartProvider>
          <StatusBar style="light" />
          <RootNavigator />
        </CartProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
