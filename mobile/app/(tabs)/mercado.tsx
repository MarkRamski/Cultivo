// Tela Mercado — Catálogo de alimentos agroecológicos
import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, RefreshControl,
} from "react-native";
import { listProducts, centsToBrl } from "../../src/api";
import { Colors, FontSize } from "../../src/theme";
import { Icon } from "../../src/components/Icon";
import { useCart } from "../../src/cart";
import { useLocalSearchParams, useRouter } from "expo-router";

const CATEGORIES = ["Todos", "Cestas", "Hortaliças", "Frutas", "Leguminosas"];

export default function MercadoScreen() {
  const router = useRouter();
  const { cat } = useLocalSearchParams<{ cat?: string }>();
  const { add, count } = useCart();
  const [products, setProducts] = useState<any[]>([]);
  const [category, setCategory] = useState(
    cat && CATEGORIES.includes(cat) ? cat : "Todos"
  );
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  async function load() {
    try {
      const res: any = await listProducts();
      setProducts(res.products || []);
    } finally { setRefreshing(false); }
  }

  useEffect(() => { load(); }, []);

  const filtered = products.filter((p) => {
    if (!p.available) return false;
    if (category !== "Todos" && p.category !== category) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <ScrollView
      style={styles.root}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.greenMain} />}
    >
      <View style={styles.topbar}>
        <Text style={styles.topbarTitle}>Mercado Agroecológico</Text>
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

      <View style={styles.sectionPad}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar alface, banana, cesta..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={Colors.textMuted}
        />
      </View>

      <View style={styles.sectionPad}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity key={c} style={[styles.chip, category === c && styles.chipActive]} onPress={() => setCategory(c)}>
              <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={[styles.sectionPad, { paddingBottom: 20 }]}>
        <View style={styles.grid}>
          {filtered.map((p) => (
            <View key={p.id} style={styles.card}>
              <TouchableOpacity
                style={styles.cardEmoji}
                onPress={() => router.push(`/mercado/${p.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Ver detalhes de ${p.name}`}
              >
                <Text style={styles.cardTag}>{p.category}</Text>
                <Text style={{ fontSize: 30 }}>{p.emoji}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push(`/mercado/${p.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Ver detalhes de ${p.name}`}
              >
                <Text style={styles.cardName} numberOfLines={2}>{p.name}</Text>
                <Text style={styles.cardUnit}>{p.unit} • Estoque: {p.stock}</Text>
              </TouchableOpacity>
              <View style={styles.priceRow}>
                <View>
                  <Text style={styles.priceBrl}>{centsToBrl(p.priceBrlCents)}</Text>
                  <Text style={styles.priceSolidary}>
                    {p.isBasket ? `ou ${p.priceFagulhas} Fagulha` : `ou ${p.priceFaiscas} Faíscas`}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.addBtn, justAdded === p.id && styles.addBtnDone]}
                  onPress={() => {
                    add(p);
                    setJustAdded(p.id);
                    setTimeout(() => setJustAdded((v) => (v === p.id ? null : v)), 1400);
                  }}
                  disabled={p.stock <= 0}
                  accessibilityRole="button"
                  accessibilityLabel={`Adicionar ${p.name} à sacola`}
                >
                  <Icon name={justAdded === p.id ? "basket" : "plus"} color="#fff" size={16} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  topbar: { backgroundColor: Colors.greenDeep, paddingTop: 52, paddingBottom: 18, paddingHorizontal: 16, borderBottomLeftRadius: 22, borderBottomRightRadius: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topbarTitle: { color: "#fff", fontSize: FontSize.lg, fontWeight: "700" },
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
  sectionPad: { paddingHorizontal: 16, paddingTop: 14 },
  searchInput: { backgroundColor: Colors.white, borderRadius: 11, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12.5 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 99, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, marginRight: 6 },
  chipActive: { backgroundColor: Colors.greenDeep, borderColor: Colors.greenDeep },
  chipText: { fontSize: FontSize.xs, fontWeight: "600", color: Colors.textSecondary },
  chipTextActive: { color: "#fff" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  card: { width: "47.5%", backgroundColor: Colors.white, borderRadius: 14, padding: 10, borderWidth: 1, borderColor: Colors.border },
  cardEmoji: { height: 60, borderRadius: 10, backgroundColor: Colors.surfaceSoft, justifyContent: "center", alignItems: "center", marginBottom: 6, position: "relative" },
  cardTag: { position: "absolute", top: 5, left: 5, fontSize: 9, fontWeight: "700", backgroundColor: Colors.white, borderRadius: 5, paddingHorizontal: 5, paddingVertical: 1, borderWidth: 1, borderColor: Colors.border, color: Colors.textSecondary },
  cardName: { fontSize: 12.5, fontWeight: "600", lineHeight: 17 },
  cardUnit: { fontSize: 10.5, color: Colors.textMuted, marginTop: 2 },
  priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 6 },
  priceBrl: { fontSize: 13.5, fontWeight: "800", color: Colors.textPrimary },
  priceSolidary: { fontSize: 10.5, color: Colors.textMuted },
  addBtn: { width: 28, height: 28, borderRadius: 9, backgroundColor: Colors.greenDeep, justifyContent: "center", alignItems: "center" },
  addBtnDone: { backgroundColor: Colors.greenMain },
});
