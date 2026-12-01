// Tela de Notificações — /notificacoes
// Lista os avisos do usuário (pedidos, rotas, créditos) e permite marcá-los
// como lidos. Acessada pelo sino no cabeçalho da aba Início.

import React, { useCallback, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useAuth } from "../src/auth";
import { getNotifications, markNotificationsRead } from "../src/api";
import { Colors, FontSize, Radius } from "../src/theme";
import { Icon } from "../src/components/Icon";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h}h`;
  const d = Math.floor(h / 24);
  return d === 1 ? "ontem" : `há ${d} dias`;
}

export default function NotificacoesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const res = await getNotifications(user.id);
      setItems(res.notifications || []);
    } catch {
      // mantém a lista anterior
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function markAllRead() {
    if (!user || busy) return;
    setBusy(true);
    try {
      await markNotificationsRead(user.id);
      await load();
    } finally {
      setBusy(false);
    }
  }

  const unread = items.filter((n) => !n.read).length;

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notificações</Text>
        {unread > 0 ? (
          <TouchableOpacity
            onPress={markAllRead}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel="Marcar todas como lidas"
          >
            <Text style={styles.headerAction}>{busy ? "…" : "Marcar lidas"}</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 74 }} />
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.greenMain} size="large" />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <View style={styles.emptyCircle}>
            <Icon name="bell" color={Colors.textMuted} size={24} />
          </View>
          <Text style={styles.emptyTitle}>Sem notificações</Text>
          <Text style={styles.emptySub}>
            Avisos de pedidos, entregas e créditos solidários aparecem aqui.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); load(); }}
              tintColor={Colors.greenMain}
            />
          }
        >
          {items.map((n) => (
            <View
              key={n.id}
              style={[styles.card, !n.read && styles.cardUnread]}
            >
              <View style={styles.cardTop}>
                <Text style={[styles.cardTitle, !n.read && styles.cardTitleUnread]} numberOfLines={2}>
                  {n.title}
                </Text>
                <Text style={styles.cardTime}>{timeAgo(n.createdAt)}</Text>
              </View>
              <Text style={styles.cardBody}>{n.body}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  header: {
    backgroundColor: Colors.greenDeep, paddingTop: 52, paddingBottom: 16,
    paddingHorizontal: 16, flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", gap: 10,
    borderBottomLeftRadius: 22, borderBottomRightRadius: 22,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.14)",
    justifyContent: "center", alignItems: "center",
  },
  backText: { color: "#fff", fontSize: 24, lineHeight: 26, marginTop: -2 },
  headerTitle: { color: "#fff", fontSize: FontSize.md, fontWeight: "700", flex: 1, textAlign: "center" },
  headerAction: { color: "#cfe6d9", fontSize: FontSize.sm, fontWeight: "700", width: 74, textAlign: "right" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 36, gap: 8 },
  emptyCircle: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border,
    justifyContent: "center", alignItems: "center",
  },
  emptyTitle: { fontSize: FontSize.md, fontWeight: "800", color: Colors.textPrimary, marginTop: 6 },
  emptySub: { fontSize: FontSize.base, color: Colors.textMuted, textAlign: "center", lineHeight: 19 },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: 14, marginBottom: 10,
  },
  cardUnread: { borderLeftWidth: 3, borderLeftColor: Colors.greenMain },
  cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 10, alignItems: "flex-start" },
  cardTitle: { flex: 1, fontSize: FontSize.base, fontWeight: "700", color: Colors.textPrimary },
  cardTitleUnread: { color: Colors.greenDeep },
  cardTime: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  cardBody: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4, lineHeight: 16 },
});
