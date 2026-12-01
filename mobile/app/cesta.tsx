// Tela Cesta / Sacola — revisar itens e confirmar o pedido (item 3).
// POST /api/orders valida saldo e estoque no servidor; em sucesso limpamos a
// sacola e levamos o usuário para a aba Meus Pedidos.

import React, { useEffect, useMemo, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../src/auth";
import { useCart } from "../src/cart";
import { getWallet, createOrder, centsToBrl } from "../src/api";
import { Colors, FontSize, Radius } from "../src/theme";
import { Icon } from "../src/components/Icon";

type PayOption = {
  id: "brl_wallet" | "pix_manual" | "fagulha_faisca";
  title: string;
  sub: string;
};

const PAY_OPTIONS: PayOption[] = [
  { id: "brl_wallet", title: "Saldo em Reais", sub: "Debita direto da carteira" },
  { id: "pix_manual", title: "PIX Simples", sub: "Você paga após confirmar o pedido" },
  { id: "fagulha_faisca", title: "Fagulha / Faísca", sub: "Usa sua moeda solidária" },
];

export default function CestaScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { lines, setQty, remove, clear, totalBrlCents } = useCart();

  const [wallet, setWallet] = useState<any>(null);
  const [payMode, setPayMode] = useState<PayOption["id"]>("pix_manual");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    getWallet(user.id).then(setWallet).catch(() => {});
  }, [user?.id]);

  // Totais em moeda solidária (cestas custam Fagulha; avulsos custam Faíscas)
  const solidary = useMemo(() => {
    let fagulhas = 0;
    let faiscas = 0;
    for (const l of lines) {
      if (l.product.isBasket) fagulhas += l.product.priceFagulhas * l.qty;
      else faiscas += l.product.priceFaiscas * l.qty;
    }
    return { fagulhas, faiscas };
  }, [lines]);

  const brlOk = (wallet?.brlBalanceCents ?? 0) >= totalBrlCents;
  const solidaryOk =
    (wallet?.fagulhas ?? 0) >= solidary.fagulhas &&
    (wallet?.faiscas ?? 0) >= solidary.faiscas;

  function blockReason(id: PayOption["id"]): string | null {
    if (id === "brl_wallet" && !brlOk) return "Saldo insuficiente";
    if (id === "fagulha_faisca" && !solidaryOk) return "Moeda solidária insuficiente";
    return null;
  }

  // Se a opção escolhida ficar indisponível, cai para PIX
  useEffect(() => {
    if (blockReason(payMode)) setPayMode("pix_manual");
  }, [brlOk, solidaryOk, payMode]);

  async function submit() {
    if (busy || !user || lines.length === 0) return;
    setBusy(true);
    try {
      await createOrder({
        userId: user.id,
        items: lines.map((l) => ({ productId: l.product.id, qty: l.qty })),
        payMode,
      });
      clear();
      router.replace("/pedidos");
    } catch (e: any) {
      const msg = e?.message || "Tente novamente.";
      if (Platform.OS === "web") window.alert(`Não foi possível enviar o pedido\n\n${msg}`);
      else Alert.alert("Não foi possível enviar o pedido", msg);
      setBusy(false);
    }
  }

  if (lines.length === 0) {
    return (
      <View style={styles.root}>
        <Header router={router} count={0} />
        <View style={styles.empty}>
          <View style={styles.emptyCircle}>
            <Icon name="cart" color={Colors.textMuted} size={26} />
          </View>
          <Text style={styles.emptyTitle}>Sua sacola está vazia</Text>
          <Text style={styles.emptySub}>
            Explore o Mercado Agroecológico e monte sua cesta da semana.
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => router.replace("/mercado")}
            accessibilityRole="button"
          >
            <Text style={styles.emptyBtnText}>Ir ao Mercado</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Header router={router} count={lines.length} />

      <ScrollView contentContainerStyle={{ paddingBottom: 190 }}>
        {/* Itens */}
        <View style={styles.section}>
          {lines.map((l) => (
            <View key={l.product.id} style={styles.itemCard}>
              <View style={styles.itemEmoji}>
                <Text style={{ fontSize: 26 }}>{l.product.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName} numberOfLines={2}>{l.product.name}</Text>
                <Text style={styles.itemUnit}>{l.product.unit}</Text>
                <Text style={styles.itemPrice}>
                  {centsToBrl(l.product.priceBrlCents * l.qty)}
                  <Text style={styles.itemPriceSolidary}>
                    {"  ·  "}
                    {l.product.isBasket
                      ? `${l.product.priceFagulhas * l.qty} Fagulha`
                      : `${l.product.priceFaiscas * l.qty} Faíscas`}
                  </Text>
                </Text>
              </View>
              <View style={styles.itemActions}>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => setQty(l.product.id, l.qty - 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Diminuir ${l.product.name}`}
                  >
                    <Text style={styles.stepText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.stepQty}>{l.qty}</Text>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => setQty(l.product.id, Math.min((l.product.stock ?? 99), l.qty + 1))}
                    accessibilityRole="button"
                    accessibilityLabel={`Aumentar ${l.product.name}`}
                  >
                    <Text style={styles.stepText}>+</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  onPress={() => remove(l.product.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remover ${l.product.name}`}
                >
                  <Text style={styles.removeItem}>Remover</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Forma de pagamento */}
        <Text style={styles.sectionTitle}>Forma de pagamento</Text>
        <View style={styles.section}>
          {PAY_OPTIONS.map((opt) => {
            const blocked = blockReason(opt.id);
            const active = payMode === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[styles.payCard, active && styles.payCardActive, blocked && styles.payCardBlocked]}
                onPress={() => !blocked && setPayMode(opt.id)}
                disabled={!!blocked}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
              >
                <View style={[styles.radio, active && styles.radioActive]}>
                  {active && <View style={styles.radioDot} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.payTitle}>{opt.title}</Text>
                  <Text style={[styles.paySub, blocked && { color: "#a32020" }]}>
                    {blocked ?? opt.sub}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Resumo */}
        <Text style={styles.sectionTitle}>Resumo</Text>
        <View style={styles.section}>
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal ({lines.length} tipo(s))</Text>
              <Text style={styles.summaryValue}>{centsToBrl(totalBrlCents)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Entrega fixa sexta</Text>
              <Text style={[styles.summaryValue, { color: Colors.greenMain }]}>Grátis</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTotalLabel}>Total</Text>
              <Text style={styles.summaryTotalValue}>{centsToBrl(totalBrlCents)}</Text>
            </View>
            <Text style={styles.summaryNote}>
              Moeda solidária desta sacola: {solidary.fagulhas} Fagulha(s) e{" "}
              {solidary.faiscas} Faísca(s).
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Barra fixa de confirmação */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>Total em R$</Text>
          <Text style={styles.footerTotal}>{centsToBrl(totalBrlCents)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.confirmBtn, busy && { opacity: 0.7 }]}
          onPress={submit}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Confirmar pedido"
        >
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="basket" color="#fff" size={16} />
              <Text style={styles.confirmText}>Fazer pedido</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Header({ router, count }: { router: any; count: number }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <Text style={styles.backText}>‹</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Minha sacola{count ? ` · ${count}` : ""}</Text>
      <View style={{ width: 36 }} />
    </View>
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
  empty: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32, gap: 8 },
  emptyCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border,
    justifyContent: "center", alignItems: "center",
  },
  emptyTitle: { fontSize: FontSize.md, fontWeight: "800", color: Colors.textPrimary, marginTop: 8 },
  emptySub: { fontSize: FontSize.base, color: Colors.textMuted, textAlign: "center", lineHeight: 19 },
  emptyBtn: {
    backgroundColor: Colors.greenDeep, borderRadius: 12,
    paddingHorizontal: 22, paddingVertical: 13, marginTop: 14,
  },
  emptyBtnText: { color: "#fff", fontWeight: "700", fontSize: FontSize.base },
  section: { paddingHorizontal: 16, paddingTop: 10 },
  sectionTitle: {
    fontSize: FontSize.sm, fontWeight: "800", color: Colors.textSecondary,
    textTransform: "uppercase", letterSpacing: 0.6, marginTop: 18, marginLeft: 16,
  },
  itemCard: {
    flexDirection: "row", gap: 10, backgroundColor: Colors.white,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border,
    padding: 12, marginBottom: 10,
  },
  itemEmoji: {
    width: 52, height: 52, borderRadius: 10,
    backgroundColor: Colors.surfaceSoft, justifyContent: "center", alignItems: "center",
  },
  itemName: { fontSize: FontSize.base, fontWeight: "700", color: Colors.textPrimary, lineHeight: 17 },
  itemUnit: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  itemPrice: { fontSize: FontSize.base, fontWeight: "800", color: Colors.textPrimary, marginTop: 5 },
  itemPriceSolidary: { fontSize: FontSize.xs, fontWeight: "600", color: Colors.greenMain },
  itemActions: { alignItems: "flex-end", justifyContent: "space-between" },
  stepper: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.surfaceSoft, borderRadius: 9,
    borderWidth: 1, borderColor: Colors.border,
  },
  stepBtn: { width: 30, height: 30, justifyContent: "center", alignItems: "center" },
  stepText: { fontSize: 17, fontWeight: "700", color: Colors.textPrimary, marginTop: -2 },
  stepQty: { fontSize: FontSize.base, fontWeight: "800", color: Colors.textPrimary, minWidth: 20, textAlign: "center" },
  removeItem: { fontSize: FontSize.xs, color: "#a32020", fontWeight: "700", marginTop: 8 },
  payCard: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: Colors.white, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border, padding: 14, marginBottom: 8,
  },
  payCardActive: { borderColor: Colors.greenMain, backgroundColor: "#f4fbf7" },
  payCardBlocked: { opacity: 0.55 },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: Colors.border,
    justifyContent: "center", alignItems: "center",
  },
  radioActive: { borderColor: Colors.greenMain },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.greenMain },
  payTitle: { fontSize: FontSize.base, fontWeight: "700", color: Colors.textPrimary },
  paySub: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  summary: {
    backgroundColor: Colors.white, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border, padding: 14,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  summaryLabel: { fontSize: FontSize.base, color: Colors.textSecondary },
  summaryValue: { fontSize: FontSize.base, fontWeight: "700", color: Colors.textPrimary },
  summaryDivider: { height: 1, backgroundColor: Colors.border, marginVertical: 6 },
  summaryTotalLabel: { fontSize: FontSize.md, fontWeight: "800", color: Colors.textPrimary },
  summaryTotalValue: { fontSize: FontSize.md, fontWeight: "800", color: Colors.textPrimary },
  summaryNote: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 6, lineHeight: 15 },
  footer: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    backgroundColor: Colors.white, borderTopWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  footerLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  footerTotal: { fontSize: FontSize.lg, fontWeight: "800", color: Colors.textPrimary },
  confirmBtn: {
    flexDirection: "row", gap: 8, alignItems: "center",
    backgroundColor: Colors.greenDeep, borderRadius: 12,
    paddingHorizontal: 20, paddingVertical: 14, minHeight: 48,
    justifyContent: "center",
  },
  confirmText: { color: "#fff", fontSize: FontSize.base, fontWeight: "700" },
});
