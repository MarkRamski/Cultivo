// Tela Comunidade — Colunas, Projetos Sociais/Políticos e Agradecimentos
import React, { useCallback, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, RefreshControl, KeyboardAvoidingView, Platform,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { listPosts, addComment } from "../../src/api";
import { Colors, FontSize, Radius } from "../../src/theme";
import { useAuth } from "../../src/auth";
import { Icon } from "../../src/components/Icon";
import { useRouter } from "expo-router";

const FILTERS = ["Tudo", "Coluna", "Projeto Social", "Agradecimento"];

// Rótulos de perfil como no protótipo (a API guarda o papel cru: "columnist"...)
const ROLE_LABELS: Record<string, string> = {
  customer: "Cliente",
  columnist: "Colunista",
  driver: "Entregador",
  admin: "Administrador",
};

export default function ComunidadeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [filter, setFilter] = useState("Tudo");
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try {
      const res: any = await listPosts();
      setPosts(res.posts || []);
    } finally {
      setRefreshing(false);
    }
  }

  // Recarrega ao entrar na aba (pegar posts novos publicados em /publicar)
  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const filtered = posts.filter((p) => filter === "Tudo" || p.category === filter);

  async function sendComment(postId: string) {
    const text = commentInputs[postId] || "";
    if (!text.trim()) return;
    await addComment(postId, user?.id ?? "", text);
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
    load();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        style={styles.root}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.greenMain} />}
      >
        <View style={styles.topbar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.topbarTitle}>Comunidade</Text>
            <Text style={styles.topbarSub}>Colunas, projetos e bate-papo</Text>
          </View>
          <TouchableOpacity
            style={styles.newPostBtn}
            onPress={() => router.push("/publicar")}
            accessibilityRole="button"
            accessibilityLabel="Nova publicação"
          >
            <Icon name="pen" color="#fff" size={14} />
            <Text style={styles.newPostText}>Publicar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionPad}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            {FILTERS.map((f) => (
              <TouchableOpacity key={f} style={[styles.chip, filter === f && styles.chipActive]} onPress={() => setFilter(f)}>
                <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {filtered.map((p) => (
            <View key={p.id} style={styles.postCard}>
              <View style={styles.postMeta}>
                <Text style={styles.postAuthor}>{p.authorName} · {ROLE_LABELS[p.authorRole] || p.authorRole}</Text>
                <View style={styles.pill}><Text style={styles.pillText}>{p.category}</Text></View>
              </View>
              <Text style={styles.postTitle}>{p.title}</Text>
              <Text style={styles.postBody}>{p.body}</Text>
              <Text style={styles.postDate}>{p.comments?.length || 0} comentário(s)</Text>

              {/* Comentários */}
              {p.comments?.map((c: any) => (
                <View key={c.id} style={styles.commentItem}>
                  <Text style={styles.commentText}><Text style={styles.commentAuthor}>{c.authorName}:</Text> {c.body}</Text>
                </View>
              ))}

              <View style={styles.commentForm}>
                <TextInput
                  style={styles.commentInput}
                  placeholder={`Comentar como ${user?.name?.split(" ")[0] || "você"}...`}
                  value={commentInputs[p.id] || ""}
                  onChangeText={(t) => setCommentInputs((prev) => ({ ...prev, [p.id]: t }))}
                  returnKeyType="send"
                  onSubmitEditing={() => sendComment(p.id)}
                />
                <TouchableOpacity
                  style={styles.sendBtn}
                  onPress={() => sendComment(p.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Enviar comentário em ${p.title}`}
                >
                  <Text style={styles.sendBtnText}>Enviar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  topbar: {
    backgroundColor: Colors.greenDeep, paddingTop: 52, paddingBottom: 18,
    paddingHorizontal: 16, borderBottomLeftRadius: 22, borderBottomRightRadius: 22,
    flexDirection: "row", alignItems: "center", gap: 10,
  },
  topbarTitle: { color: "#fff", fontSize: FontSize.lg, fontWeight: "700" },
  topbarSub: { color: "#bdd2c5", fontSize: FontSize.xs, marginTop: 2 },
  newPostBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.25)",
    borderRadius: 99, paddingHorizontal: 13, paddingVertical: 8,
  },
  newPostText: { color: "#fff", fontSize: FontSize.sm, fontWeight: "700" },
  sectionPad: { paddingHorizontal: 16, paddingTop: 14 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 99, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, marginRight: 6 },
  chipActive: { backgroundColor: Colors.greenDeep, borderColor: Colors.greenDeep },
  chipText: { fontSize: FontSize.xs, fontWeight: "600", color: Colors.textSecondary },
  chipTextActive: { color: "#fff" },
  postCard: { backgroundColor: Colors.white, borderRadius: 14, padding: 13, borderWidth: 1, borderColor: Colors.border, marginBottom: 12 },
  postMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  postAuthor: { fontSize: FontSize.xs, color: Colors.textMuted },
  pill: { backgroundColor: Colors.surfaceSoft, paddingVertical: 2, paddingHorizontal: 8, borderRadius: 99, borderWidth: 1, borderColor: Colors.border },
  pillText: { fontSize: 10, fontWeight: "700", color: Colors.textSecondary },
  postTitle: { fontSize: 13.5, fontWeight: "700", marginBottom: 5, lineHeight: 19 },
  postBody: { fontSize: 12, color: Colors.textSecondary, lineHeight: 17, marginBottom: 8 },
  postDate: { fontSize: 10.5, color: Colors.textMuted, marginBottom: 8 },
  commentItem: { backgroundColor: Colors.surfaceSoft, borderRadius: 9, padding: 8, marginBottom: 5 },
  commentText: { fontSize: 11.5, color: Colors.textSecondary },
  commentAuthor: { fontWeight: "700", color: Colors.greenDeep },
  commentForm: { flexDirection: "row", gap: 6, marginTop: 8 },
  commentInput: {
    flex: 1, backgroundColor: Colors.surfaceSoft,
    borderRadius: 9, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 10, paddingVertical: 7, fontSize: 11.5,
  },
  sendBtn: { backgroundColor: Colors.greenDeep, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 7, justifyContent: "center" },
  sendBtnText: { color: "#fff", fontSize: 11, fontWeight: "600" },
});
