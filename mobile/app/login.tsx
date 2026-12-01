// Tela de acesso — Cultivo
// Entrar (e-mail + senha) ou criar conta. Depois de autenticar, o layout raiz
// leva o usuário para a aba Início automaticamente.

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useAuth } from "../src/auth";
import { Colors, FontSize } from "../src/theme";
import { Icon } from "../src/components/Icon";

type Mode = "signin" | "signup";

// Contas do seed — úteis para a equipe testar sem digitar tudo
const DEMO_EMAIL = "ana.silva@email.com";
const DEMO_PASSWORD = "cultivo123";

export default function LoginScreen() {
  const { signIn, signUp, error, clearError } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [address, setAddress] = useState("");
  const [hidePassword, setHidePassword] = useState(true);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (busy) return;
    clearError();
    setBusy(true);
    const ok =
      mode === "signin"
        ? await signIn(email, password)
        : await signUp({ name, email, password, neighborhood, address });
    // Sucesso: o guard do layout raiz redireciona e o botão fica em carregamento.
    // Falha: o erro já está no contexto e o botão volta ao normal.
    if (!ok) setBusy(false);
  }

  function switchMode(next: Mode) {
    clearError();
    setMode(next);
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Cabeçalho da marca */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandCircle}>
              <Icon name="leaf" color="#fff" size={22} />
            </View>
            <Text style={styles.brandName}>Cultivo</Text>
          </View>
          <Text style={styles.headerSub}>
            Alimento agroecológico direto da colheita da sua cidade
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{mode === "signin" ? "Entrar" : "Criar conta"}</Text>
          <Text style={styles.cardSub}>
            {mode === "signin"
              ? "Use seu e-mail e senha para abrir a carteira."
              : "Cadastro gratuito. Você já começa com a cesta solidária."}
          </Text>

          {mode === "signup" && (
            <>
              <Text style={styles.label}>Nome completo</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Ex.: Ana Silva"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="words"
                accessibilityLabel="Nome completo"
              />
            </>
          )}

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="voce@email.com"
            placeholderTextColor={Colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            accessibilityLabel="E-mail"
          />

          <Text style={styles.label}>Senha</Text>
          <View style={styles.passwordRow}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry={hidePassword}
              autoComplete={mode === "signin" ? "password" : "new-password"}
              accessibilityLabel="Senha"
              onSubmitEditing={submit}
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setHidePassword((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={hidePassword ? "Exibir senha" : "Ocultar senha"}
            >
              <Icon name={hidePassword ? "eye" : "eyeOff"} color={Colors.textSecondary} size={17} />
            </TouchableOpacity>
          </View>

          {mode === "signup" && (
            <>
              <Text style={styles.label}>Bairro</Text>
              <TextInput
                style={styles.input}
                value={neighborhood}
                onChangeText={setNeighborhood}
                placeholder="Ex.: Centro"
                placeholderTextColor={Colors.textMuted}
                accessibilityLabel="Bairro"
              />
              <Text style={styles.label}>Endereço</Text>
              <TextInput
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                placeholder="Rua, número - bairro"
                placeholderTextColor={Colors.textMuted}
                accessibilityLabel="Endereço"
              />
            </>
          )}

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.submitBtn, busy && styles.submitBtnDisabled]}
            onPress={submit}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel={mode === "signin" ? "Entrar" : "Criar conta"}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>
                {mode === "signin" ? "Entrar" : "Criar conta"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchBtn}
            onPress={() => switchMode(mode === "signin" ? "signup" : "signin")}
            accessibilityRole="button"
          >
            <Text style={styles.switchText}>
              {mode === "signin" ? "Ainda não tem conta? Cadastre-se" : "Já tenho conta — entrar"}
            </Text>
          </TouchableOpacity>

          {mode === "signin" && (
            <TouchableOpacity
              style={styles.demoBox}
              onPress={() => {
                setEmail(DEMO_EMAIL);
                setPassword(DEMO_PASSWORD);
              }}
              accessibilityRole="button"
              accessibilityLabel="Preencher credenciais da conta demo"
            >
              <Icon name="info" color={Colors.textMuted} size={14} />
              <Text style={styles.demoText}>
                Conta de demonstração: {DEMO_EMAIL} · senha {DEMO_PASSWORD} (toque para preencher)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flexGrow: 1, justifyContent: "center", paddingBottom: 24 },
  header: {
    backgroundColor: Colors.greenDeep,
    paddingTop: 64,
    paddingBottom: 34,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: "center",
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandCircle: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.25)",
    justifyContent: "center", alignItems: "center",
  },
  brandName: { color: "#fff", fontSize: FontSize.xl, fontWeight: "800" },
  headerSub: { color: "#bdd2c5", fontSize: FontSize.sm, marginTop: 8, textAlign: "center" },
  card: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: -18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 18,
  },
  cardTitle: { fontSize: FontSize.lg, fontWeight: "800", color: Colors.textPrimary },
  cardSub: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4, marginBottom: 14, lineHeight: 16 },
  label: {
    fontSize: FontSize.xs, fontWeight: "700", color: Colors.textSecondary,
    marginBottom: 5, marginTop: 10,
  },
  input: {
    backgroundColor: Colors.surfaceSoft,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  passwordRow: { position: "relative" },
  passwordInput: { paddingRight: 46 },
  eyeBtn: {
    position: "absolute", right: 4, top: 4, bottom: 4,
    width: 38, justifyContent: "center", alignItems: "center",
  },
  errorBox: {
    backgroundColor: "#fdecec", borderRadius: 10,
    borderWidth: 1, borderColor: "#f6c9c9",
    padding: 10, marginTop: 14,
  },
  errorText: { color: "#a32020", fontSize: FontSize.sm },
  submitBtn: {
    backgroundColor: Colors.greenDeep,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 18,
    minHeight: 46,
    justifyContent: "center",
  },
  submitBtnDisabled: { opacity: 0.7 },
  submitText: { color: "#fff", fontSize: FontSize.base, fontWeight: "700" },
  switchBtn: { alignItems: "center", marginTop: 12 },
  switchText: { color: Colors.greenMain, fontSize: FontSize.sm, fontWeight: "700" },
  demoBox: {
    flexDirection: "row", gap: 6, alignItems: "center",
    backgroundColor: Colors.surfaceSoft, borderRadius: 10,
    borderWidth: 1, borderColor: Colors.border,
    padding: 10, marginTop: 14,
  },
  demoText: { flex: 1, color: Colors.textMuted, fontSize: FontSize.xs, lineHeight: 14 },
});
