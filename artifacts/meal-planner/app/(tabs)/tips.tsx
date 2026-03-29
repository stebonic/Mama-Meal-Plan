import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import {
  ARTIFICIAL_WARNINGS,
  PREGNANCY_TIPS,
  SNACK_ANALYZER_RULES,
} from "@/constants/pregnancyData";

const C = Colors.light;

type TabKey = "safe" | "avoid" | "snacks";

function TipCard({ text, type }: { text: string; type: "healthy" | "dangerous" }) {
  const isHealthy = type === "healthy";
  return (
    <View style={[styles.tipCard, { borderLeftColor: isHealthy ? C.secondary : "#C0392B", borderLeftWidth: 3 }]}>
      <View style={styles.tipCardIcon}>
        <Feather
          name={isHealthy ? "check-circle" : "alert-octagon"}
          size={18}
          color={isHealthy ? C.secondary : "#C0392B"}
        />
      </View>
      <Text style={styles.tipCardText}>{text}</Text>
    </View>
  );
}

function SafeTab() {
  return (
    <View>
      <Text style={styles.groupTitle}>Healthy Habits</Text>
      {PREGNANCY_TIPS.healthy.map((tip, i) => (
        <TipCard key={i} text={tip} type="healthy" />
      ))}
      <Text style={[styles.groupTitle, { marginTop: 20 }]}>Danger Warnings</Text>
      {PREGNANCY_TIPS.dangerous.map((tip, i) => (
        <TipCard key={i} text={tip} type="dangerous" />
      ))}
    </View>
  );
}

function AvoidTab() {
  return (
    <View>
      <View style={styles.avoidHeader}>
        <Feather name="slash" size={20} color="#C0392B" />
        <Text style={styles.avoidTitle}>Strictly Avoid</Text>
      </View>
      <Text style={styles.avoidSubtitle}>
        These processed and artificial substances pose direct risks to your baby's development.
      </Text>
      {ARTIFICIAL_WARNINGS.strict_avoid.map((item, i) => (
        <View key={i} style={styles.avoidCard}>
          <Feather name="x-circle" size={16} color="#C0392B" />
          <Text style={styles.avoidCardText}>{item}</Text>
        </View>
      ))}

      <View style={[styles.avoidHeader, { marginTop: 24 }]}>
        <Feather name="check-circle" size={20} color={C.secondary} />
        <Text style={[styles.avoidTitle, { color: C.secondary }]}>Organic Alternatives</Text>
      </View>
      {ARTIFICIAL_WARNINGS.organic_alternatives.map((item, i) => (
        <View key={i} style={styles.altCard}>
          <Feather name="check" size={14} color={C.secondary} />
          <Text style={styles.altCardText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function SnacksTab() {
  return (
    <View>
      <View style={styles.limitsRow}>
        <View style={[styles.limitBox, { backgroundColor: "#FDECEA" }]}>
          <Text style={styles.limitNum}>0</Text>
          <Text style={styles.limitLabel}>High-sugar{"\n"}snacks/day</Text>
        </View>
        <View style={[styles.limitBox, { backgroundColor: "#FFF8E1" }]}>
          <Text style={[styles.limitNum, { color: "#E67E22" }]}>1</Text>
          <Text style={styles.limitLabel}>High-sodium{"\n"}snacks/day</Text>
        </View>
      </View>

      <Text style={styles.groupTitle}>High-Sugar Items — AVOID</Text>
      <View style={styles.keywordWrap}>
        {SNACK_ANALYZER_RULES.high_sugar_keywords.map((kw) => (
          <View key={kw} style={[styles.kwBadge, { backgroundColor: "#FDECEA" }]}>
            <Text style={[styles.kwText, { color: "#C0392B" }]}>{kw}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.groupTitle, { marginTop: 16 }]}>High-Sodium Items — LIMIT</Text>
      <View style={styles.keywordWrap}>
        {SNACK_ANALYZER_RULES.high_sodium_keywords.map((kw) => (
          <View key={kw} style={[styles.kwBadge, { backgroundColor: "#FFF8E1" }]}>
            <Text style={[styles.kwText, { color: "#E67E22" }]}>{kw}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.groupTitle, { marginTop: 16 }]}>Approved Snacks</Text>
      {SNACK_ANALYZER_RULES.healthy_snack_recommendations.map((snack, i) => (
        <View key={i} style={styles.approvedSnack}>
          <Feather name="check-circle" size={15} color={C.secondary} />
          <Text style={styles.approvedSnackText}>{snack}</Text>
        </View>
      ))}
    </View>
  );
}

export default function TipsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabKey>("safe");

  const topPt = Platform.OS === "web" ? 67 : insets.top;

  const TABS: { key: TabKey; label: string; icon: keyof typeof Feather.glyphMap }[] = [
    { key: "safe", label: "Safety Tips", icon: "shield" },
    { key: "avoid", label: "Avoid List", icon: "slash" },
    { key: "snacks", label: "Snack Rules", icon: "check-square" },
  ];

  return (
    <View style={[styles.container, { paddingTop: topPt }]}>
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Safety Dashboard</Text>
        <Text style={styles.pageSubtitle}>Protect you and your baby every day</Text>
      </View>

      <View style={styles.tabBar}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
            activeOpacity={0.8}
          >
            <Feather
              name={tab.icon}
              size={14}
              color={activeTab === tab.key ? "#fff" : C.textSecondary}
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: Platform.OS === "web" ? 134 : 100, paddingTop: 8 }}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "safe" && <SafeTab />}
        {activeTab === "avoid" && <AvoidTab />}
        {activeTab === "snacks" && <SnacksTab />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  pageHeader: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 },
  pageTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: C.text },
  pageSubtitle: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", marginTop: 2 },
  tabBar: { flexDirection: "row", marginHorizontal: 20, backgroundColor: C.surfaceSecondary, borderRadius: 12, padding: 4, marginBottom: 8, gap: 4 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 9, borderRadius: 9 },
  tabActive: { backgroundColor: C.primary },
  tabText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.textSecondary },
  tabTextActive: { color: "#fff" },
  scroll: { flex: 1 },
  groupTitle: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.textSecondary, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 10 },
  tipCard: { backgroundColor: C.surface, borderRadius: 12, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "flex-start", gap: 12, shadowColor: C.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  tipCardIcon: { marginTop: 1 },
  tipCardText: { fontSize: 14, color: C.text, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 20 },
  avoidHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  avoidTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#C0392B" },
  avoidSubtitle: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 12 },
  avoidCard: { backgroundColor: "#FDECEA", borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "flex-start", gap: 10 },
  avoidCardText: { fontSize: 14, color: "#B71C1C", fontFamily: "Inter_500Medium", flex: 1, lineHeight: 19 },
  altCard: { backgroundColor: "#F0FBF4", borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 10 },
  altCardText: { fontSize: 14, color: "#1B5E20", fontFamily: "Inter_500Medium", flex: 1 },
  limitsRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  limitBox: { flex: 1, borderRadius: 14, padding: 16, alignItems: "center" },
  limitNum: { fontSize: 36, fontFamily: "Inter_700Bold", color: "#C0392B" },
  limitLabel: { fontSize: 12, color: C.textSecondary, fontFamily: "Inter_500Medium", textAlign: "center", marginTop: 4, lineHeight: 16 },
  keywordWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 4 },
  kwBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  kwText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  approvedSnack: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.surface, borderRadius: 10, padding: 12, marginBottom: 8 },
  approvedSnackText: { fontSize: 14, color: C.text, fontFamily: "Inter_400Regular" },
});
