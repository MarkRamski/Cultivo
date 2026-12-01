// Tela Perfil — dados da conta, preferências e saída
// Acessada pelo avatar na aba Início (item 2: rota /perfil).

import React, { useState } from "react";
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Switch, Alert, ActivityIndicator, Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth, ROLE_LABELS } from "../src/auth";
import { Colors, FontSize, Radius } from "../src/theme";
import { Icon } from "../src/components/Icon";

export default function PerfilScreen() {
  const router = useRouter();
  const { user, updateUser, signOut } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [neighborhood, setNeighborhood] = useState(user?.neighborhood ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [notifications, setNotifications] = useState(user?.notificationsEnabled ?? true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const initials = (user?.name ?? "")
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("");

  async function save() {
    if (busy || !user) return;
    setBusy(true);
    setSaved(false);
    const ok = await updateUser({
      name,
      neighborhood,
      address,
      notificationsEnabled: notifications,
    });
    setBusy(false);
    if (ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  }

  function confirmSignOut() {
    // React Native Web não implementa Alert — no web usamos o confirm nativo.
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm("Deseja encerrar a sessão no Cultivo?")) {
        signOut().then(() => router.replace("/login"));
      }
      return;
    }
    Alert.alert("Sair da conta", "Deseja encerrar a sessão no Cultivo?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/login");
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Meu perfil</Text>
        <View style={{ width: 36 }} />
      </View>

      <View style={styles.body}>
        {/* Identidade */}
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {(user?.roles?.length ? user.roles : [user?.role ?? "customer"])
                .map((r) => ROLE_LABELS[r] || r)
                .join(" · ")}
            </Text>
          </View>
          {user?.handle ? <Text style={styles.handle}>{user.handle}</Text> : null}
        </View>

        {/* Dados */}
        <Text style={styles.sectionTitle}>Dados da conta</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Nome completo</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholderTextColor={Colors.textMuted}
            accessibilityLabel="Nome completo"
          />

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={[styles.input, styles.inputDisabled]}
            value={user?.email}
            editable={false}
            accessibilityLabel="E-mail"
          />

          <Text style={styles.label}>Bairro</Text>
          <TextInput
            style={styles.input}
            value={neighborhood}
            onChangeText={setNeighborhood}
            placeholder="Ex.: Centro"
            placeholderTextColor={Colors.textMuted}
            accessibilityLabel="Bairro"
          />

          <Text style={styles.label}>Endereço de entrega</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="Rua, número - bairro"
            placeholderTextColor={Colors.textMuted}
            accessibilityLabel="Endereço de entrega"
          />
        </View>

        {/* Preferências */}
        <Text style={styles.sectionTitle}>Preferências</Text>
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Notificações</Text>
              <Text style={styles.switchSub}>
                Avisos de pedidos, rotas e créditos solidários
              </Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ true: Colors.greenMain, false: Colors.border }}
              thumbColor="#fff"
              accessibilityLabel="Ativar notificações"
            />
          </View>
        </View>

        {/* Ações */}
        <TouchableOpacity
          style={[styles.saveBtn, busy && { opacity: 0.7 }]}
          onPress={save}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Salvar alterações"
        >
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveText}>{saved ? "Salvo ✓" : "Salvar alterações"}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={confirmSignOut}
          accessibilityRole="button"
          accessibilityLabel="Sair da conta"
        >
          <Icon name="swap" color={Colors.textSecondary} size={15} />
          <Text style={styles.signOutText}>Sair da conta</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Projeto Cultivo · v0.1.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  header: {
    backgroundColor: Colors.greenDeep,
    paddingTop: 52,
    paddingBottom: 18,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.14)",
    justifyContent: "center", alignItems: "center",
  },
  backText: { color: "#fff", fontSize: 24, lineHeight: 26, marginTop: -2 },
  headerTitle: { color: "#fff", fontSize: FontSize.lg, fontWeight: "700" },
  body: { paddingHorizontal: 16, paddingTop: 16 },
  identity: { alignItems: "center", marginBottom: 6 },
  avatar: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: Colors.greenMain,
    justifyContent: "center", alignItems: "center",
    borderWidth: 3, borderColor: Colors.white,
  },
  avatarText: { color: "#fff", fontSize: FontSize.xl, fontWeight: "800" },
  name: { fontSize: FontSize.lg, fontWeight: "800", color: Colors.textPrimary, marginTop: 10 },
  email: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  roleBadge: {
    backgroundColor: Colors.greenSoft, borderRadius: Radius.full,
    borderWidth: 1, borderColor: "#c9e5d5",
    paddingHorizontal: 10, paddingVertical: 3, marginTop: 8,
  },
  roleText: { color: Colors.greenDeep, fontSize: FontSize.xs, fontWeight: "700" },
  handle: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 5 },
  sectionTitle: {
    fontSize: FontSize.sm, fontWeight: "800", color: Colors.textSecondary,
    textTransform: "uppercase", letterSpacing: 0.6, marginTop: 20, marginBottom: 8,
  },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border, padding: 14,
  },
  label: {
    fontSize: FontSize.xs, fontWeight: "700",
    color: Colors.textSecondary, marginBottom: 5, marginTop: 10,
  },
  input: {
    backgroundColor: Colors.surfaceSoft, borderRadius: 11,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 12, paddingVertical: 11,
    fontSize: FontSize.base, color: Colors.textPrimary,
  },
  inputDisabled: { color: Colors.textMuted, backgroundColor: "#f0f2f0" },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  switchLabel: { fontSize: FontSize.base, fontWeight: "700", color: Colors.textPrimary },
  switchSub: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2, lineHeight: 14 },
  saveBtn: {
    backgroundColor: Colors.greenDeep, borderRadius: 12,
    paddingVertical: 14, alignItems: "center",
    marginTop: 20, minHeight: 48, justifyContent: "center",
  },
  saveText: { color: "#fff", fontSize: FontSize.base, fontWeight: "700" },
  signOutBtn: {
    flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
    backgroundColor: Colors.white, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.border,
    paddingVertical: 13, marginTop: 10,
  },
  signOutText: { fontSize: FontSize.base, fontWeight: "700", color: Colors.textSecondary },
  version: {
    textAlign: "center", fontSize: FontSize.xs,
    color: Colors.textMuted, marginTop: 18,
  },
});
