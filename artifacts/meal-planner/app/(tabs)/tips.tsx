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
import {
  ANC_SCHEDULE,
  DANGER_SIGNS,
  computeANCDates,
  formatDate,
} from "@/constants/babyDevelopment";
import { useMealPlan } from "@/context/MealPlanContext";

const C = Colors.light;

type TabKey = "checkups" | "safe" | "avoid" | "danger";

// ─── ANC Schedule tab ─────────────────────────────────────────────────────────

function CheckupsTab({ lmpDate }: { lmpDate: string }) {
  const visits = lmpDate ? computeANCDates(lmpDate) : null;

  if (!lmpDate || !visits) {
    return (
      <View style={styles.noDateBox}>
        <Feather name="calendar" size={36} color={C.textSecondary} />
        <Text style={styles.noDateTitle}>No pregnancy date set</Text>
        <Text style={styles.noDateSubtitle}>
          Go back to the home screen and tap the edit icon to complete your profile. Your exact hospital visit dates will appear here once your LMP date is entered.
        </Text>
        {ANC_SCHEDULE.map((visit) => (
          <View key={visit.visitNumber} style={styles.visitCard}>
            <View style={[styles.visitNumBadge, { backgroundColor: C.primary + "20" }]}>
              <Text style={[styles.visitNumText, { color: C.primary }]}>{visit.visitNumber}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.visitLabel}>{visit.label}</Text>
              <Text style={styles.visitWeek}>Around week {visit.gestationalWeek}</Text>
            </View>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View>
      <View style={styles.ancBanner}>
        <Feather name="calendar" size={18} color={C.primary} />
        <Text style={styles.ancBannerText}>Your personalised Ghana ANC schedule — 8 visits for a safe delivery</Text>
      </View>
      {visits.map((visit) => (
        <View
          key={visit.visitNumber}
          style={[
            styles.visitCard,
            visit.isPast && styles.visitCardPast,
            visit.isNext && styles.visitCardNext,
          ]}
        >
          <View style={[
            styles.visitNumBadge,
            { backgroundColor: visit.isPast ? C.border : visit.isNext ? C.primary : C.primary + "20" },
          ]}>
            {visit.isPast
              ? <Feather name="check" size={14} color={C.textSecondary} />
              : <Text style={[styles.visitNumText, { color: visit.isNext ? "#fff" : C.primary }]}>{visit.visitNumber}</Text>
            }
          </View>

          <View style={{ flex: 1 }}>
            <View style={styles.visitTitleRow}>
              <Text style={[styles.visitLabel, visit.isPast && styles.visitLabelPast]}>
                {visit.label}
              </Text>
              {visit.isNext && (
                <View style={styles.nextBadge}>
                  <Text style={styles.nextBadgeText}>NEXT VISIT</Text>
                </View>
              )}
              {visit.isPast && (
                <Text style={styles.pastBadge}>Done</Text>
              )}
            </View>

            <Text style={[styles.visitDate, { color: visit.isNext ? C.primary : visit.isPast ? C.textSecondary : C.text }]}>
              {formatDate(visit.scheduledDate)}
            </Text>
            <Text style={styles.visitWeek}>Gestational week {visit.gestationalWeek}</Text>

            {(visit.isNext || !visit.isPast) && (
              <View style={styles.visitPurposeList}>
                {visit.purpose.slice(0, 2).map((p, i) => (
                  <View key={i} style={styles.visitPurposeRow}>
                    <Feather name="circle" size={6} color={C.textSecondary} />
                    <Text style={styles.visitPurposeText}>{p}</Text>
                  </View>
                ))}
              </View>
            )}

            {visit.isNext && (
              <View style={styles.mustBringBox}>
                <Text style={styles.mustBringTitle}>Bring with you:</Text>
                {visit.mustBring.map((b, i) => (
                  <View key={i} style={styles.mustBringRow}>
                    <Feather name="briefcase" size={12} color={C.primary} />
                    <Text style={styles.mustBringText}>{b}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

// ─── Safety tips tab ─────────────────────────────────────────────────────────

function TipCard({ text, type }: { text: string; type: "healthy" | "dangerous" }) {
  const isHealthy = type === "healthy";
  return (
    <View style={[styles.tipCard, { borderLeftColor: isHealthy ? C.secondary : "#C0392B" }]}>
      <Feather name={isHealthy ? "check-circle" : "alert-octagon"} size={18} color={isHealthy ? C.secondary : "#C0392B"} />
      <Text style={styles.tipCardText}>{text}</Text>
    </View>
  );
}

function SafeTab() {
  return (
    <View>
      <Text style={styles.groupTitle}>Healthy Habits</Text>
      {PREGNANCY_TIPS.healthy.map((tip, i) => <TipCard key={i} text={tip} type="healthy" />)}
      <Text style={[styles.groupTitle, { marginTop: 20 }]}>Danger Warnings</Text>
      {PREGNANCY_TIPS.dangerous.map((tip, i) => <TipCard key={i} text={tip} type="dangerous" />)}
    </View>
  );
}

// ─── Avoid list tab ───────────────────────────────────────────────────────────

function AvoidTab() {
  return (
    <View>
      <View style={styles.avoidHeader}>
        <Feather name="slash" size={20} color="#C0392B" />
        <Text style={styles.avoidTitle}>Strictly Avoid</Text>
      </View>
      <Text style={styles.avoidSubtitle}>These items pose direct risks to your baby's brain, organs, and blood.</Text>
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
      <Text style={[styles.groupTitle, { marginTop: 20 }]}>Snack Rules</Text>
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
      <Text style={styles.groupTitle}>Approved Snacks</Text>
      {SNACK_ANALYZER_RULES.healthy_snack_recommendations.map((snack, i) => (
        <View key={i} style={styles.approvedSnack}>
          <Feather name="check-circle" size={15} color={C.secondary} />
          <Text style={styles.approvedSnackText}>{snack}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Danger signs tab ────────────────────────────────────────────────────────

function DangerTab() {
  return (
    <View>
      <View style={styles.dangerBanner}>
        <Feather name="alert-octagon" size={20} color="#fff" />
        <Text style={styles.dangerBannerText}>Report these signs to your clinic or nearest hospital IMMEDIATELY — do not wait.</Text>
      </View>
      {DANGER_SIGNS.map((item, i) => (
        <View key={i} style={styles.dangerCard}>
          <View style={styles.dangerCardIcon}>
            <Feather name="alert-triangle" size={18} color="#C0392B" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.dangerSign}>{item.sign}</Text>
            <View style={styles.dangerActionBox}>
              <Text style={styles.dangerAction}>{item.action}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function TipsScreen() {
  const insets = useSafeAreaInsets();
  const { userProfile } = useMealPlan();
  const [activeTab, setActiveTab] = useState<TabKey>("checkups");

  const topPt = Platform.OS === "web" ? 67 : insets.top;

  const TABS: { key: TabKey; label: string; icon: keyof typeof Feather.glyphMap }[] = [
    { key: "checkups", label: "Checkups", icon: "calendar" },
    { key: "safe", label: "Tips", icon: "shield" },
    { key: "avoid", label: "Avoid", icon: "slash" },
    { key: "danger", label: "Danger Signs", icon: "alert-octagon" },
  ];

  return (
    <View style={[styles.container, { paddingTop: topPt }]}>
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Safety Dashboard</Text>
        <Text style={styles.pageSubtitle}>Protect your baby every single day</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBarScroll}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
            activeOpacity={0.8}
          >
            <Feather name={tab.icon} size={14} color={activeTab === tab.key ? "#fff" : C.textSecondary} />
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: Platform.OS === "web" ? 134 : 100, paddingTop: 8 }}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "checkups" && <CheckupsTab lmpDate={userProfile.lmpDate} />}
        {activeTab === "safe" && <SafeTab />}
        {activeTab === "avoid" && <AvoidTab />}
        {activeTab === "danger" && <DangerTab />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  pageHeader: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 },
  pageTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: C.text },
  pageSubtitle: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", marginTop: 2 },
  tabBarScroll: { flexGrow: 0, marginBottom: 4 },
  tab: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 9, paddingHorizontal: 14, borderRadius: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border },
  tabActive: { backgroundColor: C.primary, borderColor: C.primary },
  tabText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.textSecondary },
  tabTextActive: { color: "#fff" },
  scroll: { flex: 1 },
  // ANC Checkups
  ancBanner: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.primary + "15", borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: C.primary + "30" },
  ancBannerText: { flex: 1, fontSize: 13, color: C.primary, fontFamily: "Inter_600SemiBold", lineHeight: 18 },
  visitCard: { backgroundColor: C.surface, borderRadius: 14, padding: 14, marginBottom: 12, flexDirection: "row", alignItems: "flex-start", gap: 12, shadowColor: C.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  visitCardPast: { opacity: 0.6 },
  visitCardNext: { borderWidth: 2, borderColor: C.primary, backgroundColor: "#FFF8F4" },
  visitNumBadge: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", marginTop: 2 },
  visitNumText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  visitTitleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
  visitLabel: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text, flex: 1 },
  visitLabelPast: { color: C.textSecondary },
  nextBadge: { backgroundColor: C.primary, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  nextBadgeText: { fontSize: 9, color: "#fff", fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  pastBadge: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_500Medium" },
  visitDate: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  visitWeek: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_400Regular", marginBottom: 8 },
  visitPurposeList: { gap: 4, marginBottom: 8 },
  visitPurposeRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  visitPurposeText: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 17 },
  mustBringBox: { backgroundColor: C.primary + "10", borderRadius: 10, padding: 10, gap: 6, marginTop: 4 },
  mustBringTitle: { fontSize: 11, fontFamily: "Inter_700Bold", color: C.primary, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 },
  mustBringRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  mustBringText: { fontSize: 13, color: C.text, fontFamily: "Inter_400Regular", flex: 1 },
  // No date state
  noDateBox: { gap: 12, alignItems: "center", paddingTop: 20 },
  noDateTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  noDateSubtitle: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 19, marginBottom: 16 },
  // Tips
  groupTitle: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.textSecondary, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 10 },
  tipCard: { backgroundColor: C.surface, borderRadius: 12, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "flex-start", gap: 12, borderLeftWidth: 3, shadowColor: C.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  tipCardText: { fontSize: 14, color: C.text, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 20 },
  // Avoid
  avoidHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  avoidTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#C0392B" },
  avoidSubtitle: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 12 },
  avoidCard: { backgroundColor: "#FDECEA", borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "flex-start", gap: 10 },
  avoidCardText: { fontSize: 14, color: "#B71C1C", fontFamily: "Inter_500Medium", flex: 1, lineHeight: 19 },
  altCard: { backgroundColor: "#F0FBF4", borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 10 },
  altCardText: { fontSize: 14, color: "#1B5E20", fontFamily: "Inter_500Medium", flex: 1 },
  limitsRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  limitBox: { flex: 1, borderRadius: 14, padding: 16, alignItems: "center" },
  limitNum: { fontSize: 36, fontFamily: "Inter_700Bold", color: "#C0392B" },
  limitLabel: { fontSize: 12, color: C.textSecondary, fontFamily: "Inter_500Medium", textAlign: "center", marginTop: 4, lineHeight: 16 },
  approvedSnack: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.surface, borderRadius: 10, padding: 12, marginBottom: 8 },
  approvedSnackText: { fontSize: 14, color: C.text, fontFamily: "Inter_400Regular" },
  // Danger signs
  dangerBanner: { flexDirection: "row", alignItems: "flex-start", gap: 10, backgroundColor: "#C0392B", borderRadius: 12, padding: 14, marginBottom: 16 },
  dangerBannerText: { fontSize: 13, color: "#fff", fontFamily: "Inter_600SemiBold", flex: 1, lineHeight: 18 },
  dangerCard: { flexDirection: "row", alignItems: "flex-start", gap: 12, backgroundColor: C.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderLeftWidth: 3, borderLeftColor: "#C0392B", shadowColor: C.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  dangerCardIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#FDECEA", alignItems: "center", justifyContent: "center" },
  dangerSign: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, lineHeight: 19, marginBottom: 6 },
  dangerActionBox: { backgroundColor: "#FDECEA", borderRadius: 8, padding: 8 },
  dangerAction: { fontSize: 13, color: "#B71C1C", fontFamily: "Inter_500Medium", lineHeight: 18 },
});
