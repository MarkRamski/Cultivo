// Tela Publicar — /publicar
// Criar coluna, projeto social ou agradecimento na Comunidade.
// A API libera Coluna/Projeto Social apenas para quem tem o papel de
// Colunista (ou Admin) entre os seus papéis — no app as opções são
// habilitadas/desabilitadas conforme a sessão atual.

import React, { useState } from "react";
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, Platform, KeyboardAvoidingView,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth, ROLE_LABELS } from "../src/auth";
import { createPost } from "../src/api";
import { Colors, FontSize, Radius } from "../src/theme";
import { Icon } from "../src/components/Icon";

type Category = "Coluna" | "Projeto Social" | "Agradecimento";

const CATEGORIES: { id: Category; needsColumnist: boolean; hint: string }[] = [
  { id: "Coluna", needsColumnist: true, hint: "Artigos e reflexões" },
  { id: "Projeto Social", needsColumnist: true, hint: "Mutirões e campanhas" },
  { id: "Agradecimento", needsColumnist: false, hint: "Aberto a todos" },
];

export default function PublicarScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const roles = user?.roles?.length ? user.roles : [user?.role ?? "customer"];
  const canColumn = roles.includes("columnist") || roles.includes("admin");

  const [category, setCategory] = useState<Category>(canColumn ? "Coluna" : "Agradecimento");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  async function publish() {
    if (busy || !user) return;
    if (!title.trim() || !body.trim()) {
      const msg = "Preencha título e texto.";
      if (Platform.OS === "web") window.alert(msg);
      else Alert.alert("Faltam dados", msg);
      return;
    }
    setBusy(true);
    try {
      await createPost({ authorId: user.id, category, title: title.trim(), body: body.trim() });
      router.back();
    } catch (e: any) {
      const msg = e?.message || "Tente novamente.";
      if (Platform.OS === "web") window.alert(`Não foi possível publicar\n\n${msg}`);
      else Alert.alert("Não foi possível publicar", msg);
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova publicação</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {/* Aviso de permissão */}
        <View style={[styles.notice, canColumn && styles.noticeOk]}>
          <Icon name="info" color={canColumn ? Colors.greenDeep : Colors.textSecondary} size={15} />
          <Text style={styles.noticeText}>
            {canColumn
              ? `Seus papéis (${roles.map((r) => ROLE_LABELS[r] || r).join(", ")}) permitem publicar colunas e projetos.`
              : "Seu perfil é Cliente: você pode publicar Agradecimentos. Para colunas e projetos, peça à coordenação o papel de Colunista."}
          </Text>
        </View>

        <Text style={styles.label}>Categoria</Text>
        <View style={styles.catRow}>
          {CATEGORIES.map((c) => {
            const disabled = c.needsColumnist && !canColumn;
            const active = category === c.id;
            return (
              <TouchableOpacity
                key={c.id}
                style={[styles.catCard, active && styles.catActive, disabled && styles.catDisabled]}
                onPress={() => !disabled && setCategory(c.id)}
                disabled={disabled}
                accessibilityRole="radio"
                accessibilityState={{ selected: active, disabled }}
              >
                <Text style={[styles.catTitle, active && styles.catTitleActive]}>{c.id}</Text>
                <Text style={[styles.catHint, active && { color: "#cfe6d9" }]}>
                  {disabled ? "Requer papel de Colunista" : c.hint}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Título</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Assunto da publicação"
          placeholderTextColor={Colors.textMuted}
          accessibilityLabel="Título da publicação"
        />

        <Text style={styles.label}>Texto</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          value={body}
          onChangeText={setBody}
          placeholder="Compartilhe uma ideia, projeto ou agradecimento..."
          placeholderTextColor={Colors.textMuted}
          multiline
          textAlignVertical="top"
          accessibilityLabel="Texto da publicação"
        />

        <TouchableOpacity
          style={[styles.publishBtn, busy && { opacity: 0.7 }]}
          onPress={publish}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Publicar agora"
        >
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="pen" color="#fff" size={15} />
              <Text style={styles.publishText}>Publicar agora</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  header: {
    backgroundColor: Colors.greenDeep, paddingTop: 52, paddingBottom: 16,
    paddingHorizontal: 16, flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 22, borderBottomRightRadius: 22,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.14)",
    justifyContent: "center", alignItems: "center",
  },
  backText: { color: "#fff", fontSize: 24, lineHeight: 26, marginTop: -2 },
  headerTitle: { color: "#fff", fontSize: FontSize.md, fontWeight: "700" },
  notice: {
    flexDirection: "row", gap: 8, alignItems: "flex-start",
    backgroundColor: Colors.white, borderRadius: Radius.sm,
    borderWidth: 1, borderColor: Colors.border,
    borderLeftWidth: 3, borderLeftColor: Colors.textMuted,
    padding: 12,
  },
  noticeOk: { borderLeftColor: Colors.greenMain, backgroundColor: "#f4fbf7" },
  noticeText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 16 },
  label: {
    fontSize: FontSize.xs, fontWeight: "700", color: Colors.textSecondary,
    marginBottom: 6, marginTop: 16,
  },
  catRow: { gap: 8 },
  catCard: {
    backgroundColor: Colors.white, borderRadius: Radius.sm,
    borderWidth: 1, borderColor: Colors.border, padding: 12,
  },
  catActive: { borderColor: Colors.greenMain, backgroundColor: "#f4fbf7" },
  catDisabled: { opacity: 0.55 },
  catTitle: { fontSize: FontSize.base, fontWeight: "700", color: Colors.textPrimary },
  catTitleActive: { color: Colors.greenDeep },
  catHint: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  input: {
    backgroundColor: Colors.white, borderRadius: Radius.sm,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 12, paddingVertical: 11,
    fontSize: FontSize.base, color: Colors.textPrimary,
  },
  textarea: { minHeight: 140, paddingTop: 12 },
  publishBtn: {
    flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
    backgroundColor: Colors.greenDeep, borderRadius: 12,
    paddingVertical: 14, marginTop: 22, minHeight: 48,
  },
  publishText: { color: "#fff", fontSize: FontSize.base, fontWeight: "700" },
});
