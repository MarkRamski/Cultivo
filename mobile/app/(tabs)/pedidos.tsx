// Tela Meus Pedidos — histórico e status em tempo real
import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity,
} from "react-native";
import { listOrders, centsToBrl } from "../../src/api";
import { Colors, FontSize } from "../../src/theme";
import { useAuth } from "../../src/auth";

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  confirmed: { label: "Confirmado", color: Colors.info, bg: "#eaf1fc" },
  preparing: { label: "Em separação", color: "#a8400a", bg: Colors.orangeSoft },
  out_for_delivery: { label: "Saiu p/ entrega", color: "#a8400a", bg: Colors.orangeSoft },
  delivered: { label: "Entregue", color: Colors.greenDeep, bg: Colors.greenSoft },
};

// Formas de pagamento em linguagem humana (a API usa chaves técnicas)
const PAY_LABELS: Record<string, string> = {
  brl_wallet: "Saldo em Reais",
  pix_manual: "PIX Simples",
  fagulha_faisca: "Fagulha / Faísca",
  hybrid: "Misto (R$ + Moeda Solidária)",
};

export default function PedidosScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    if (!user) return;
    try {
      const res: any = await listOrders();
      setOrders((res.orders || []).filter((o: any) => o.userId === user.id));
    } finally { setRefreshing(false); }
  }

  useEffect(() => { load(); }, [user?.id]);

  return (
    <ScrollView
      style={styles.root}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.greenMain} />}
    >
      <View style={styles.topbar}>
        <Text style={styles.topbarTitle}>Meus Pedidos</Text>
        <Text style={styles.topbarSub}>Entregas fixas na cidade</Text>
      </View>

      <View style={styles.sectionPad}>
        {orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhum pedido ainda</Text>
            <Text style={styles.emptySub}>Visite o Mercado e faça seu primeiro pedido!</Text>
          </View>
        ) : (
          orders.map((o) => {
            const st = STATUS_MAP[o.status] || { label: o.status, color: Colors.textMuted, bg: Colors.surfaceSoft };
            return (
              <View key={o.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardCode}>Pedido #{o.code}</Text>
                  <View style={[styles.pill, { backgroundColor: st.bg }]}>
                    <Text style={[styles.pillText, { color: st.color }]}>{st.label}</Text>
                  </View>
                </View>
                <Text style={styles.cardBrl}>{centsToBrl(o.totalBrlCents)}</Text>
                <Text style={styles.cardItems}>
                  {o.items?.map((it: any) => `${it.qty}x ${it.name}`).join(", ")}
                </Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.cardPayment}>{PAY_LABELS[o.payMode] || o.payMode}</Text>
                  <Text style={styles.cardDate}>{new Date(o.createdAt).toLocaleDateString("pt-BR")}</Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  topbar: { backgroundColor: Colors.greenDeep, paddingTop: 52, paddingBottom: 18, paddingHorizontal: 16, borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
  topbarTitle: { color: "#fff", fontSize: FontSize.lg, fontWeight: "700" },
  topbarSub: { color: "#bdd2c5", fontSize: FontSize.xs, marginTop: 2 },
  sectionPad: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 20 },
  emptyCard: { backgroundColor: Colors.white, borderRadius: 14, padding: 24, alignItems: "center", borderWidth: 1, borderColor: Colors.border },
  emptyTitle: { fontSize: FontSize.base, fontWeight: "700", marginBottom: 6 },
  emptySub: { fontSize: 12, color: Colors.textSecondary, textAlign: "center" },
  card: { backgroundColor: Colors.white, borderRadius: 14, padding: 13, borderWidth: 1, borderColor: Colors.border, marginBottom: 10 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  cardCode: { fontSize: FontSize.base, fontWeight: "700" },
  pill: { paddingVertical: 3, paddingHorizontal: 9, borderRadius: 99 },
  pillText: { fontSize: 11, fontWeight: "700" },
  cardBrl: { fontSize: FontSize.xl, fontWeight: "800", color: Colors.greenDeep, marginBottom: 4 },
  cardItems: { fontSize: 11.5, color: Colors.textSecondary, marginBottom: 8 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between" },
  cardPayment: { fontSize: 11, color: Colors.textMuted },
  cardDate: { fontSize: 11, color: Colors.textMuted },
});
