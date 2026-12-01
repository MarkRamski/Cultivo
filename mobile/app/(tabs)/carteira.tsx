// Tela de Carteira — App Cultivo
// Sub-aba Reais (R$): saldo, recarga via PIX, extrato
// Sub-aba Fagulhas & Faíscas: saldos solidários, transferir, como ganhar, extrato

import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, Modal, TextInput,
} from "react-native";
import { getWallet, depositBrl, centsToBrl, listUsers, transferSolidary } from "../../src/api";
import { Colors, FontSize, Radius } from "../../src/theme";
import { Icon } from "../../src/components/Icon";
import { useAuth } from "../../src/auth";

type SubTab = "brl" | "solidary";
type Sheet = null | "earn" | "transfer";

export default function CarteiraScreen() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<any>(null);
  const [subTab, setSubTab] = useState<SubTab>("brl");
  const [ledgerFilter, setLedgerFilter] = useState<"all" | "in" | "out">("all");
  const [refreshing, setRefreshing] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Folhas (bottom sheets): "Como ganhar" e "Transferir"
  const [sheet, setSheet] = useState<Sheet>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [trTo, setTrTo] = useState("");
  const [trUnit, setTrUnit] = useState<"faisca" | "fagulha">("faisca");
  const [trAmount, setTrAmount] = useState("1");
  const [trNote, setTrNote] = useState("");
  const [trBusy, setTrBusy] = useState(false);
  const [trMsg, setTrMsg] = useState<string | null>(null);

  async function load() {
    if (!user) return;
    try {
      const w = await getWallet(user.id);
      setWallet(w);
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, [user?.id]);

  // Abre a folha de transferência carregando a lista de participantes
  async function openTransfer() {
    setSheet("transfer");
    setTrMsg(null);
    if (users.length === 0) {
      try {
        const res: any = await listUsers();
        const others = (res.users || []).filter((u: any) => u.id !== user?.id);
        setUsers(others);
        setTrTo(others[0]?.id ?? "");
      } catch {
        setTrMsg("Não foi possível carregar a lista de participantes.");
      }
    }
  }

  async function sendTransfer() {
    if (trBusy || !user || !trTo) return;
    const amount = Number(trAmount);
    if (!Number.isInteger(amount) || amount <= 0) {
      setTrMsg("Quantidade inválida.");
      return;
    }
    setTrBusy(true);
    setTrMsg(null);
    try {
      await transferSolidary({
        fromUserId: user.id,
        toUserId: trTo,
        unit: trUnit,
        amount,
        note: trNote.trim() || undefined,
      });
      setTrMsg(`✓ ${amount} ${trUnit === "fagulha" ? "Fagulha(s)" : "Faísca(s)"} enviada(s)!`);
      setTrNote("");
      setTrAmount("1");
      load();
    } catch (e: any) {
      setTrMsg(e?.message || "Não foi possível transferir.");
    } finally {
      setTrBusy(false);
    }
  }

  const ledger: any[] = wallet?.ledger ?? [];
  const filtered = ledger.filter((e) => {
    if (subTab === "brl") return e.unit === "brl_cents";
    if (subTab === "solidary") return e.unit !== "brl_cents";
    return true;
  }).filter((e) => {
    if (ledgerFilter === "all") return true;
    return e.type === ledgerFilter;
  });

  return (
    <View style={styles.root}>
    <ScrollView
      style={{ flex: 1 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.greenMain} />}
    >
      {/* Topbar sóbrio */}
      <View style={styles.topbar}>
        <Text style={styles.topbarTitle}>Carteira</Text>
        <TouchableOpacity
          onPress={() => setHidden((v) => !v)}
          style={styles.iconBtn}
          accessibilityRole="button"
          accessibilityLabel={hidden ? "Exibir valores" : "Ocultar valores"}
        >
          <Icon name={hidden ? "eyeOff" : "eye"} color="#fff" size={17} />
        </TouchableOpacity>
      </View>

      {/* Segmented sub-abas */}
      <View style={styles.sectionPad}>
        <View style={styles.segTabs}>
          {(["brl", "solidary"] as SubTab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.segBtn, subTab === tab && styles.segBtnActive]}
              onPress={() => setSubTab(tab)}
              accessibilityRole="tab"
              accessibilityState={{ selected: subTab === tab }}
              accessibilityLabel={tab === "brl" ? "Reais" : "Fagulhas e Faíscas"}
            >
              <Text style={[styles.segBtnText, subTab === tab && styles.segBtnTextActive]}>
                {tab === "brl" ? "Reais (R$)" : "Fagulhas & Faíscas"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Conteúdo da sub-aba */}
      <View style={styles.sectionPad}>
        {subTab === "brl" ? (
          <>
            <View style={styles.card}>
              <View style={styles.balRow}>
                <View>
                  <Text style={styles.cardLabel}>Saldo disponível em conta</Text>
                  <Text style={styles.balBrl}>
                    {hidden ? "R$ •••••" : centsToBrl(wallet?.brlBalanceCents ?? 0)}
                  </Text>
                </View>
                <TouchableOpacity style={styles.btnPrimary} onPress={async () => {
                  await depositBrl(user!.id, 5000);
                  load();
                }}>
                  <Text style={styles.btnPrimaryText}>+ Via PIX</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Extrato em Reais</Text>
            {filtered.length === 0 ? (
              <Text style={styles.emptyText}>Nenhuma movimentação em reais.</Text>
            ) : (
              <View style={styles.card}>
                {filtered.map((e, i) => (
                  <View key={e.id} style={[styles.ledgerRow, i < filtered.length - 1 && styles.ledgerDivider]}>
                    <View style={[styles.ledgerIco, e.type === "in" ? styles.ledgerIcoIn : styles.ledgerIcoOut]}>
                      <Icon
                        name={e.type === "in" ? "arrowDown" : "arrowUp"}
                        color={e.type === "in" ? Colors.greenDeep : Colors.textSecondary}
                        size={15}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.ledgerTitle}>{e.reason}</Text>
                      <Text style={styles.ledgerDate}>{e.description}</Text>
                    </View>
                    <Text style={[styles.ledgerAmount, e.type === "in" ? styles.amountIn : styles.amountOut]}>
                      {e.type === "in" ? "+" : "-"}{centsToBrl(e.amount)}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </>
        ) : (
          <>
            <View style={styles.solidaryRow}>
              <View style={styles.solidaryBox}>
                <Text style={styles.cardLabel}>Fagulhas</Text>
                <Text style={styles.balSolidary}>{hidden ? "••" : (wallet?.fagulhas ?? 0)}</Text>
                <Text style={styles.balSub}>1 Fagulha = 1 cesta (10 itens)</Text>
              </View>
              <View style={styles.solidaryBox}>
                <Text style={styles.cardLabel}>Faíscas</Text>
                <Text style={styles.balSolidary}>{hidden ? "••" : (wallet?.faiscas ?? 0)}</Text>
                <Text style={styles.balSub}>Para itens avulsos</Text>
              </View>
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.btnPrimary, styles.btnRow, { flex: 1 }]}
                onPress={openTransfer}
                accessibilityRole="button"
                accessibilityLabel="Transferir Fagulha ou Faísca"
              >
                <Icon name="swap" color="#fff" size={16} />
                <Text style={styles.btnPrimaryText}>Transferir</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnSecondary, styles.btnRow, { flex: 1 }]}
                onPress={() => { setTrMsg(null); setSheet("earn"); }}
                accessibilityRole="button"
                accessibilityLabel="Como ganhar Fagulhas e Faíscas"
              >
                <Icon name="info" color={Colors.textPrimary} size={16} />
                <Text style={styles.btnSecondaryText}>Como ganhar</Text>
              </TouchableOpacity>
            </View>

            {/* Filtro do extrato solidário */}
            <View style={styles.chipRow}>
              {(["all", "in", "out"] as const).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.chip, ledgerFilter === f && styles.chipActive]}
                  onPress={() => setLedgerFilter(f)}
                >
                  <Text style={[styles.chipText, ledgerFilter === f && styles.chipTextActive]}>
                    {f === "all" ? "Tudo" : f === "in" ? "Entradas" : "Saídas"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {filtered.length === 0 ? (
              <Text style={styles.emptyText}>Nenhuma movimentação solidária.</Text>
            ) : (
              <View style={styles.card}>
                {filtered.map((e, i) => (
                  <View key={e.id} style={[styles.ledgerRow, i < filtered.length - 1 && styles.ledgerDivider]}>
                    <View style={[styles.ledgerIco, e.type === "in" ? styles.ledgerIcoIn : styles.ledgerIcoOut]}>
                      <Icon
                        name={e.type === "in" ? "arrowDown" : "arrowUp"}
                        color={e.type === "in" ? Colors.greenDeep : Colors.textSecondary}
                        size={15}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.ledgerTitle}>{e.reason}</Text>
                      <Text style={styles.ledgerDate}>{e.description}</Text>
                    </View>
                    <Text style={[styles.ledgerAmount, e.type === "in" ? styles.amountIn : styles.amountOut]}>
                      {e.type === "in" ? "+" : "-"}{e.amount} {e.unit === "fagulha" ? "Fagulha" : "Faísca"}{e.amount > 1 ? "s" : ""}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>

    {/* Folha "Como ganhar" */}
    <Modal
      visible={sheet === "earn"}
      transparent
      animationType="slide"
      onRequestClose={() => setSheet(null)}
    >
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setSheet(null)}>
        <TouchableOpacity style={styles.sheet} activeOpacity={1}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Como funciona a Fagulha e a Faísca</Text>

          <View style={styles.sheetBox}>
            <Text style={styles.sheetBoxTitle}>1 Fagulha = 1 Cesta Agroecológica (10 itens)</Text>
            <Text style={styles.sheetBoxText}>
              As Faíscas são usadas nos itens avulsos (ex.: Alface = 2, Cheiro-verde = 1,
              Banana = 5, Mamão = 2).
            </Text>
          </View>

          <Text style={styles.sheetSection}>Você ganha moeda solidária quando:</Text>
          {[
            ["Trabalho voluntário:", "mutirões no campo, triagem e entregas."],
            ["Compra direta:", "aquisição de cotas no projeto."],
            ["Reconhecimento:", "bônus atribuído pela coordenação."],
            ["Transferência:", "envio direto entre participantes pelo app."],
          ].map(([t, d]) => (
            <View key={t} style={styles.sheetBullet}>
              <View style={styles.sheetDot} />
              <Text style={styles.sheetBulletText}>
                <Text style={styles.sheetBulletTitle}>{t}</Text> {d}
              </Text>
            </View>
          ))}

          <TouchableOpacity
            style={styles.sheetBtn}
            onPress={() => setSheet(null)}
            accessibilityRole="button"
          >
            <Text style={styles.sheetBtnText}>Fechar</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>

    {/* Folha "Transferir" */}
    <Modal
      visible={sheet === "transfer"}
      transparent
      animationType="slide"
      onRequestClose={() => setSheet(null)}
    >
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setSheet(null)}>
        <TouchableOpacity style={styles.sheet} activeOpacity={1}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Transferir Fagulha ou Faísca</Text>
          <Text style={styles.sheetSub}>
            Seu saldo: {wallet?.fagulhas ?? 0} Fagulha(s) • {wallet?.faiscas ?? 0} Faísca(s)
          </Text>

          <Text style={styles.fieldLabel}>Destinatário</Text>
          <View style={styles.select}>
            {users.length === 0 ? (
              <Text style={styles.selectPlaceholder}>Carregando participantes…</Text>
            ) : (
              users.map((u) => (
                <TouchableOpacity
                  key={u.id}
                  style={[styles.selectItem, trTo === u.id && styles.selectItemActive]}
                  onPress={() => setTrTo(u.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: trTo === u.id }}
                >
                  <Text style={[styles.selectItemText, trTo === u.id && { color: Colors.greenDeep, fontWeight: "700" }]}>
                    {u.name} ({u.handle})
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </View>

          <View style={styles.fieldRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Unidade</Text>
              <View style={styles.unitRow}>
                {(["faisca", "fagulha"] as const).map((unit) => (
                  <TouchableOpacity
                    key={unit}
                    style={[styles.unitBtn, trUnit === unit && styles.unitBtnActive]}
                    onPress={() => setTrUnit(unit)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: trUnit === unit }}
                  >
                    <Text style={[styles.unitText, trUnit === unit && { color: "#fff" }]}>
                      {unit === "faisca" ? "Faíscas" : "Fagulhas"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={{ width: 96 }}>
              <Text style={styles.fieldLabel}>Quantidade</Text>
              <TextInput
                style={styles.input}
                value={trAmount}
                onChangeText={setTrAmount}
                keyboardType="number-pad"
                accessibilityLabel="Quantidade"
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Observação (opcional)</Text>
          <TextInput
            style={styles.input}
            value={trNote}
            onChangeText={setTrNote}
            placeholder="Ex: Obrigado pela ajuda no mutirão"
            placeholderTextColor={Colors.textMuted}
            accessibilityLabel="Observação"
          />

          {trMsg && (
            <View style={[styles.trMsg, trMsg.startsWith("✓") && styles.trMsgOk]}>
              <Text style={[styles.trMsgText, trMsg.startsWith("✓") && { color: Colors.greenDeep }]}>{trMsg}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.sheetBtn, trBusy && { opacity: 0.7 }]}
            onPress={sendTransfer}
            disabled={trBusy}
            accessibilityRole="button"
            accessibilityLabel="Confirmar transferência"
          >
            <Text style={styles.sheetBtnText}>
              {trBusy ? "Enviando…" : "Confirmar transferência"}
            </Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  topbar: {
    backgroundColor: Colors.greenDeep, paddingTop: 52, paddingBottom: 18,
    paddingHorizontal: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    borderBottomLeftRadius: 22, borderBottomRightRadius: 22,
  },
  topbarTitle: { color: "#fff", fontSize: FontSize.lg, fontWeight: "700" },
  iconBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.12)", justifyContent: "center", alignItems: "center" },
  sectionPad: { paddingHorizontal: 16, paddingTop: 14 },
  sectionTitle: { fontSize: 14, fontWeight: "700", marginBottom: 10, marginTop: 14 },
  segTabs: { flexDirection: "row", backgroundColor: Colors.surfaceSoft, borderRadius: Radius.md, padding: 3, gap: 3 },
  segBtn: { flex: 1, padding: 8, borderRadius: 10, alignItems: "center" },
  segBtnActive: { backgroundColor: Colors.white },
  segBtnText: { fontSize: 12, fontWeight: "600", color: Colors.textSecondary },
  segBtnTextActive: { color: Colors.greenDeep },
  card: { backgroundColor: Colors.white, borderRadius: 14, padding: 13, borderWidth: 1, borderColor: Colors.border },
  balRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: "600", marginBottom: 4 },
  balBrl: { fontSize: FontSize.xxl, fontWeight: "800", color: Colors.greenDeep },
  solidaryRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  solidaryBox: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 10,
    padding: 10, borderWidth: 1, borderColor: Colors.border,
  },
  balSolidary: { fontSize: FontSize.xl, fontWeight: "800", color: Colors.textPrimary, marginTop: 2 },
  balSub: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  actionsRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  chipRow: { flexDirection: "row", gap: 6, marginBottom: 10 },
  chip: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 99, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.greenDeep, borderColor: Colors.greenDeep },
  chipText: { fontSize: FontSize.xs, fontWeight: "600", color: Colors.textSecondary },
  chipTextActive: { color: "#fff" },
  emptyText: { fontSize: 12, color: Colors.textMuted, marginTop: 8 },
  ledgerRow: { flexDirection: "row", alignItems: "center", paddingVertical: 9, gap: 10 },
  ledgerDivider: { borderBottomWidth: 1, borderBottomColor: Colors.surfaceSoft },
  ledgerIco: { width: 32, height: 32, borderRadius: 9, justifyContent: "center", alignItems: "center" },
  ledgerIcoIn: { backgroundColor: Colors.greenSoft },
  ledgerIcoOut: { backgroundColor: Colors.surfaceSoft },
  ledgerTitle: { fontSize: 12, fontWeight: "600" },
  ledgerDate: { fontSize: 10.5, color: Colors.textMuted },
  ledgerAmount: { fontSize: 12, fontWeight: "700", textAlign: "right" },
  amountIn: { color: Colors.greenMain },
  amountOut: { color: Colors.textPrimary },
  btnPrimary: { backgroundColor: Colors.greenDeep, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, alignItems: "center" },
  btnRow: { flexDirection: "row", gap: 6, justifyContent: "center", alignItems: "center" },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: FontSize.base },
  btnSecondary: { backgroundColor: Colors.surfaceSoft, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, alignItems: "center", borderWidth: 1, borderColor: Colors.border },
  btnSecondaryText: { color: Colors.textPrimary, fontWeight: "600", fontSize: FontSize.base },

  // --- Folhas (bottom sheets) ---
  backdrop: { flex: 1, backgroundColor: "rgba(10,20,14,0.45)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    paddingHorizontal: 18, paddingTop: 10, paddingBottom: 28,
    maxHeight: "86%",
  },
  sheetHandle: {
    width: 42, height: 4, borderRadius: 2,
    backgroundColor: Colors.border, alignSelf: "center", marginBottom: 14,
  },
  sheetTitle: { fontSize: FontSize.lg, fontWeight: "800", color: Colors.textPrimary, marginBottom: 10 },
  sheetSub: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: 12 },
  sheetBox: {
    backgroundColor: Colors.surfaceSoft, borderRadius: Radius.sm,
    borderWidth: 1, borderColor: Colors.border, padding: 12, marginBottom: 14,
  },
  sheetBoxTitle: { fontSize: FontSize.base, fontWeight: "800", color: Colors.textPrimary },
  sheetBoxText: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4, lineHeight: 17 },
  sheetSection: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.textPrimary, marginBottom: 8 },
  sheetBullet: { flexDirection: "row", gap: 8, alignItems: "flex-start", marginBottom: 7 },
  sheetDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.greenMain, marginTop: 6 },
  sheetBulletText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 17 },
  sheetBulletTitle: { fontWeight: "700", color: Colors.textPrimary },
  sheetBtn: {
    backgroundColor: Colors.greenDeep, borderRadius: 12,
    paddingVertical: 14, alignItems: "center", marginTop: 16,
  },
  sheetBtnText: { color: "#fff", fontSize: FontSize.base, fontWeight: "700" },
  fieldLabel: {
    fontSize: FontSize.xs, fontWeight: "700",
    color: Colors.textSecondary, marginBottom: 6, marginTop: 12,
  },
  select: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSoft, padding: 6, gap: 4,
  },
  selectPlaceholder: { fontSize: FontSize.sm, color: Colors.textMuted, padding: 8 },
  selectItem: { paddingVertical: 9, paddingHorizontal: 10, borderRadius: 8 },
  selectItemActive: { backgroundColor: Colors.greenSoft, borderWidth: 1, borderColor: "#c9e5d5" },
  selectItemText: { fontSize: FontSize.sm, color: Colors.textPrimary },
  fieldRow: { flexDirection: "row", gap: 12 },
  unitRow: { flexDirection: "row", gap: 6 },
  unitBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center",
    backgroundColor: Colors.surfaceSoft, borderWidth: 1, borderColor: Colors.border,
  },
  unitBtnActive: { backgroundColor: Colors.greenDeep, borderColor: Colors.greenDeep },
  unitText: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.textPrimary },
  input: {
    backgroundColor: Colors.white, borderRadius: 10,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 12, paddingVertical: 10,
    fontSize: FontSize.base, color: Colors.textPrimary,
  },
  trMsg: {
    backgroundColor: "#fdecec", borderRadius: 10, borderWidth: 1,
    borderColor: "#f6c9c9", padding: 10, marginTop: 12,
  },
  trMsgOk: { backgroundColor: Colors.greenSoft, borderColor: "#c9e5d5" },
  trMsgText: { fontSize: FontSize.sm, color: "#a32020" },
});
