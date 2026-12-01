// Tela de Início — App Cultivo (Android)
// Estilo Itaú + Flash Benefícios:
//   - Cabeçalho em gradiente verde com saldo em Reais como destaque principal
//   - Saldo Fagulhas & Faíscas em destaque secundário
//   - Atalhos rápidos (Mercado, Cesta, Carteira, Comunidade)
//   - Banner do ciclo de entrega fixo
//   - Grid 2 colunas com alimentos da colheita da semana

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { listProducts, getWallet, centsToBrl, getNotifications } from "../../src/api";
import { Colors, Radius, FontSize } from "../../src/theme";
import { Icon, IconName } from "../../src/components/Icon";
import { useAuth } from "../../src/auth";
import { useCart } from "../../src/cart";

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { add, count } = useCart();
  const [wallet, setWallet] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [unread, setUnread] = useState(0);

  const userName = user?.name ?? "";
  const neighborhood = user?.neighborhood ?? "";
  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("");

  async function load() {
    if (!user) return;
    try {
      const [w, p] = await Promise.all([
        getWallet(user.id),
        listProducts(),
      ]);
      setWallet(w);
      setProducts((p as any).products || []);
      // Sino: só o contador de não-lidas
      getNotifications(user.id)
        .then((r) => setUnread((r.notifications || []).filter((n: any) => !n.read).length))
        .catch(() => {});
    } catch {
      // Exibe dados vazios graciosamente
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Recarrega ao entrar/ voltar para a aba (atualiza saldo e badge do sino)
  useFocusEffect(
    useCallback(() => {
      load();
    }, [user?.id])
  );
  const onRefresh = useCallback(() => { setRefreshing(true); load(); }, []);

  const featured = products.filter((p) => p.available && p.stock > 0).slice(0, 4);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.greenMain} size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.root}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.greenMain} />}
    >
      {/* Cabeçalho com carteira */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.userRow}
            onPress={() => router.push("/perfil")}
            accessibilityRole="button"
            accessibilityLabel={`Abrir perfil de ${userName}`}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View>
              <Text style={styles.headerSub}>Cultivo • {neighborhood}</Text>
              <Text style={styles.headerName}>Olá, {userName.split(" ")[0]}</Text>
            </View>
          </TouchableOpacity>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => router.push("/notificacoes")}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel={
                unread > 0 ? `Notificações, ${unread} não lidas` : "Notificações"
              }
            >
              <Icon name="bell" color="#fff" size={17} />
              {unread > 0 && (
                <View style={styles.bagBadge}>
                  <Text style={styles.bagBadgeText}>{unread > 9 ? "9+" : unread}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/cesta")}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel={`Sacola com ${count} itens`}
            >
              <Icon name="cart" color="#fff" size={17} />
              {count > 0 && (
                <View style={styles.bagBadge}>
                  <Text style={styles.bagBadgeText}>{count}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setBalanceHidden((v) => !v)}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel={balanceHidden ? "Exibir valores" : "Ocultar valores"}
            >
              <Icon name={balanceHidden ? "eyeOff" : "eye"} color="#fff" size={17} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Card de carteira */}
        <View style={styles.walletCard}>
          <Text style={styles.walletLabel}>Conta Cultivo</Text>
          <View style={styles.walletSplit}>
            <View style={styles.balPrimary}>
              <Text style={styles.balPrimaryLabel}>Saldo em Reais</Text>
              <Text style={styles.balPrimaryValue}>
                {balanceHidden ? "R$ •••••" : centsToBrl(wallet?.brlBalanceCents ?? 0)}
              </Text>
              <Text style={styles.balPrimarySub}>Conta principal</Text>
            </View>
            <View style={styles.balSecondary}>
              <Text style={styles.balSecondaryLabel}>Moeda Solidária</Text>
              <Text style={styles.balSecondaryValue}>
                {balanceHidden
                  ? "••"
                  : `${wallet?.fagulhas ?? 0} Fag.`}
              </Text>
              <Text style={styles.balSecondarySub}>
                {balanceHidden ? "••" : `${wallet?.faiscas ?? 0} Faíscas`}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Ações rápidas */}
      <View style={styles.quickActions}>
        {[
          { label: "Mercado", route: "/mercado", icon: "market" as IconName },
          { label: "Cesta 10 itens", route: "/mercado?cat=Cestas", icon: "basket" as IconName },
          { label: "Carteira", route: "/carteira", icon: "wallet" as IconName },
          { label: "Comunidade", route: "/comunidade", icon: "community" as IconName },
        ].map((a) => (
          <TouchableOpacity
            key={a.label}
            style={styles.quickBtn}
            onPress={() => router.push(a.route as any)}
            accessibilityRole="button"
            accessibilityLabel={a.label}
          >
            <View style={styles.quickIco}>
              <Icon name={a.icon} color={Colors.greenMain} size={20} />
            </View>
            <Text style={styles.quickLabel}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Banner do ciclo */}
      <View style={styles.sectionPad}>
        <View style={styles.cycleBanner}>
          <View style={styles.cycleIco}>
            <Icon name="truck" color="#fff" size={18} />
          </View>
          <View>
            <Text style={styles.cycleName}>Entrega Fixa — Sexta-feira</Text>
            <Text style={styles.cycleSub}>Pedidos até Quinta, 18h • Sexta entre 08h e 13h</Text>
          </View>
        </View>
      </View>

      {/* Colheita da semana */}
      <View style={styles.sectionPad}>
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Colheita da semana</Text>
          <TouchableOpacity
            onPress={() => router.push("/mercado")}
            accessibilityRole="link"
            accessibilityLabel="Ver catálogo completo"
          >
            <Text style={styles.linkAction}>Ver catálogo ›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.productGrid}>
          {featured.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={styles.productCard}
              onPress={() => router.push(`/mercado/${p.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Ver detalhes de ${p.name}`}
            >
              <View style={styles.productEmoji}>
                <Text style={styles.productEmojiText}>{p.emoji}</Text>
              </View>
              <Text style={styles.productName} numberOfLines={2}>{p.name}</Text>
              <Text style={styles.productUnit}>{p.unit}</Text>
              <View style={styles.productPriceRow}>
                <View>
                  <Text style={styles.priceBrl}>{centsToBrl(p.priceBrlCents)}</Text>
                  <Text style={styles.priceSolidary}>
                    ou {p.isBasket ? `${p.priceFagulhas} Fagulha` : `${p.priceFaiscas} Faíscas`}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => add(p)}
                  disabled={p.stock <= 0}
                  accessibilityRole="button"
                  accessibilityLabel={`Adicionar ${p.name} à sacola`}
                >
                  <Icon name="plus" color="#fff" size={16} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Colors.bg },
  header: {
    backgroundColor: Colors.greenDeep,
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 20,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  userRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.25)",
    justifyContent: "center", alignItems: "center",
  },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  headerSub: { color: "#bdd2c5", fontSize: FontSize.xs },
  headerName: { color: "#fff", fontWeight: "700", fontSize: FontSize.md },
  iconBtn: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.12)",
    justifyContent: "center", alignItems: "center",
  },
  bagBadge: {
    position: "absolute", top: -5, right: -5,
    backgroundColor: Colors.orange, borderRadius: 9,
    minWidth: 17, height: 17, paddingHorizontal: 3,
    justifyContent: "center", alignItems: "center",
    borderWidth: 2, borderColor: Colors.greenDeep,
  },
  bagBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  walletCard: {
    backgroundColor: "rgba(255,255,255,0.09)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    padding: 12,
  },
  walletLabel: { color: "#c8dcd0", fontSize: FontSize.xs, marginBottom: 10 },
  walletSplit: { flexDirection: "row", gap: 8 },
  balPrimary: {
    flex: 1.25, backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 11, padding: 10,
  },
  balPrimaryLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: "600" },
  balPrimaryValue: { fontSize: FontSize.xl, fontWeight: "800", color: Colors.greenDeep, marginTop: 2 },
  balPrimarySub: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  balSecondary: {
    flex: 1,
    backgroundColor: "rgba(8,28,18,0.45)",
    borderRadius: 11, padding: 10,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.1)",
  },
  balSecondaryLabel: { color: "#bfd4c7", fontSize: FontSize.xs },
  balSecondaryValue: { color: "#fff", fontWeight: "700", fontSize: FontSize.base, marginTop: 3 },
  balSecondarySub: { color: "#a3bfb0", fontSize: FontSize.xs, marginTop: 2 },
  quickActions: { flexDirection: "row", paddingHorizontal: 16, paddingTop: 14, gap: 8 },
  quickBtn: { flex: 1, alignItems: "center", gap: 6 },
  quickIco: {
    width: 44, height: 44, borderRadius: 13,
    backgroundColor: Colors.white,
    borderWidth: 1, borderColor: Colors.border,
    justifyContent: "center", alignItems: "center",
  },
  quickLabel: { fontSize: FontSize.xs, fontWeight: "600", color: Colors.textPrimary, textAlign: "center" },
  sectionPad: { paddingHorizontal: 16, paddingTop: 14 },
  sectionTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 14, fontWeight: "700" },
  linkAction: { fontSize: 12, fontWeight: "700", color: Colors.orange },
  cycleBanner: {
    backgroundColor: Colors.white,
    borderRadius: 13,
    borderWidth: 1, borderColor: "#ffd8be",
    borderLeftWidth: 3.5, borderLeftColor: Colors.orange,
    padding: 11, flexDirection: "row", alignItems: "center", gap: 11,
  },
  cycleIco: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.orange, justifyContent: "center", alignItems: "center" },
  cycleName: { fontSize: 12.5, fontWeight: "700" },
  cycleSub: { fontSize: 11, color: Colors.textSecondary },
  productGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  productCard: {
    width: "47.5%",
    backgroundColor: Colors.white,
    borderRadius: 14, padding: 10,
    borderWidth: 1, borderColor: Colors.border,
  },
  productEmoji: {
    height: 60, borderRadius: 10, backgroundColor: Colors.surfaceSoft,
    justifyContent: "center", alignItems: "center", marginBottom: 5,
  },
  productEmojiText: { fontSize: 30 },
  productName: { fontSize: 12.5, fontWeight: "600", lineHeight: 17 },
  productUnit: { fontSize: 10.5, color: Colors.textMuted, marginTop: 2 },
  productPriceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: "auto", paddingTop: 6 },
  priceBrl: { fontSize: 13.5, fontWeight: "800", color: Colors.textPrimary },
  priceSolidary: { fontSize: 10.5, color: Colors.textMuted },
  addBtn: {
    width: 28, height: 28, borderRadius: 9,
    backgroundColor: Colors.greenDeep, justifyContent: "center", alignItems: "center",
  },
});
