// Tela de detalhe do produto — /mercado/:id
// Mostra descrição, preços (R$ e moeda solidária), estoque e deixa adicionar
// à sacola com quantidade. O pedido em si é feito na tela /cesta.

import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { listProducts, centsToBrl } from "../../src/api";
import { Colors, FontSize, Radius } from "../../src/theme";
import { Icon } from "../../src/components/Icon";
import { useCart } from "../../src/cart";

export default function ProdutoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { add, count } = useCart();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res: any = await listProducts();
        const found = (res.products || []).find((p: any) => p.id === id);
        if (!cancelled) setProduct(found ?? null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={Colors.greenMain} size="large" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.loading}>
        <Text style={styles.notFound}>Produto não encontrado.</Text>
        <TouchableOpacity onPress={() => router.replace("/mercado")} style={styles.backLink}>
          <Text style={styles.backLinkText}>Voltar ao Mercado</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const maxQty = Math.max(1, Math.min(product.stock ?? 99, 20));

  function addToCart() {
    add(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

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
        <Text style={styles.headerTitle} numberOfLines={1}>{product.name}</Text>
        <TouchableOpacity
          style={styles.bagBtn}
          onPress={() => router.push("/cesta")}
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
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>{product.emoji}</Text>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{product.category}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.unit}>
            {product.unit} • Estoque: {product.stock} {product.stock === 1 ? "unidade" : "unidades"}
          </Text>

          <View style={styles.priceCard}>
            <View>
              <Text style={styles.priceLabel}>Saldo em Reais</Text>
              <Text style={styles.priceBrl}>{centsToBrl(product.priceBrlCents)}</Text>
            </View>
            <View style={styles.priceDivider} />
            <View>
              <Text style={styles.priceLabel}>Moeda Solidária</Text>
              <Text style={styles.priceSolidary}>
                {product.isBasket
                  ? `${product.priceFagulhas} Fagulha`
                  : `${product.priceFaiscas} Faíscas`}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Sobre o produto</Text>
          <Text style={styles.description}>
            {product.description ||
              "Alimento agroecológico produzido pelas famílias agricultoras parceiras do Projeto Cultivo."}
          </Text>

          <Text style={styles.sectionTitle}>Quantidade</Text>
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              accessibilityRole="button"
              accessibilityLabel="Diminuir quantidade"
            >
              <Text style={[styles.qtyBtnText, qty <= 1 && styles.qtyBtnDisabled]}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{qty}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQty((q) => Math.min(maxQty, q + 1))}
              disabled={qty >= maxQty}
              accessibilityRole="button"
              accessibilityLabel="Aumentar quantidade"
            >
              <Text style={[styles.qtyBtnText, qty >= maxQty && styles.qtyBtnDisabled]}>+</Text>
            </TouchableOpacity>
            <Text style={styles.qtyHint}>máx. {maxQty} em estoque</Text>
          </View>
        </View>
      </ScrollView>

      {/* Barra fixa de compra */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>Total em R$</Text>
          <Text style={styles.footerTotal}>
            {centsToBrl(product.priceBrlCents * qty)}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, added && styles.addBtnDone]}
          onPress={addToCart}
          disabled={product.stock <= 0}
          accessibilityRole="button"
          accessibilityLabel="Adicionar à sacola"
        >
          <Icon name={added ? "basket" : "plus"} color="#fff" size={16} />
          <Text style={styles.addBtnText}>
            {product.stock <= 0 ? "Sem estoque" : added ? "Na sacola ✓" : "Adicionar à sacola"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  loading: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Colors.bg, gap: 12 },
  notFound: { fontSize: FontSize.md, color: Colors.textSecondary },
  backLink: {
    backgroundColor: Colors.greenDeep, borderRadius: 10,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  backLinkText: { color: "#fff", fontWeight: "700", fontSize: FontSize.base },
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
  bagBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.14)",
    justifyContent: "center", alignItems: "center",
  },
  bagBadge: {
    position: "absolute", top: -4, right: -4,
    backgroundColor: Colors.orange, borderRadius: 9,
    minWidth: 18, height: 18, paddingHorizontal: 4,
    justifyContent: "center", alignItems: "center",
    borderWidth: 2, borderColor: Colors.greenDeep,
  },
  bagBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  hero: {
    backgroundColor: Colors.white, margin: 16, marginBottom: 0,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border,
    height: 170, justifyContent: "center", alignItems: "center",
  },
  heroEmoji: { fontSize: 76 },
  tag: {
    position: "absolute", top: 10, left: 10,
    backgroundColor: Colors.surfaceSoft, borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, borderColor: Colors.border,
  },
  tagText: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.textSecondary },
  body: { paddingHorizontal: 16, paddingTop: 16 },
  name: { fontSize: FontSize.xl, fontWeight: "800", color: Colors.textPrimary },
  unit: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 4 },
  priceCard: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.white, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: 14, marginTop: 14, gap: 14,
  },
  priceDivider: { width: 1, height: 38, backgroundColor: Colors.border },
  priceLabel: {
    fontSize: FontSize.xs, fontWeight: "700",
    color: Colors.textSecondary, marginBottom: 3,
  },
  priceBrl: { fontSize: FontSize.lg, fontWeight: "800", color: Colors.textPrimary },
  priceSolidary: { fontSize: FontSize.md, fontWeight: "700", color: Colors.greenMain },
  sectionTitle: {
    fontSize: FontSize.sm, fontWeight: "800", color: Colors.textSecondary,
    textTransform: "uppercase", letterSpacing: 0.6, marginTop: 22, marginBottom: 8,
  },
  description: { fontSize: FontSize.base, color: Colors.textSecondary, lineHeight: 20 },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  qtyBtn: {
    width: 42, height: 42, borderRadius: 12,
    backgroundColor: Colors.white, borderWidth: 1,
    borderColor: Colors.border, justifyContent: "center", alignItems: "center",
  },
  qtyBtnText: { fontSize: 22, fontWeight: "700", color: Colors.textPrimary, marginTop: -2 },
  qtyBtnDisabled: { color: Colors.textMuted, opacity: 0.5 },
  qtyValue: { fontSize: FontSize.lg, fontWeight: "800", color: Colors.textPrimary, minWidth: 28, textAlign: "center" },
  qtyHint: { fontSize: FontSize.xs, color: Colors.textMuted },
  footer: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    backgroundColor: Colors.white, borderTopWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  footerLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  footerTotal: { fontSize: FontSize.lg, fontWeight: "800", color: Colors.textPrimary },
  addBtn: {
    flexDirection: "row", gap: 8, alignItems: "center",
    backgroundColor: Colors.greenDeep, borderRadius: 12,
    paddingHorizontal: 18, paddingVertical: 14, minHeight: 48,
    justifyContent: "center",
  },
  addBtnDone: { backgroundColor: Colors.greenMain },
  addBtnText: { color: "#fff", fontSize: FontSize.base, fontWeight: "700" },
});
