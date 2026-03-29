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
import { ARTIFICIAL_WARNINGS, PREGNANCY_TIPS } from "@/constants/pregnancyData";
import { useMealPlan } from "@/context/MealPlanContext";

const C = Colors.light;

interface NutrientGuide {
  name: string;
  recommended: number;
  unit: string;
  description: string;
  africanSources: string[];
  color: string;
  icon: keyof typeof Feather.glyphMap;
}

const PREGNANCY_NUTRIENTS: NutrientGuide[] = [
  {
    name: "Iron",
    recommended: 27,
    unit: "mg/day",
    description: "Critical for oxygen transport and preventing anaemia during pregnancy.",
    africanSources: ["Egusi soup", "Efo riro", "Kontomire stew", "Afang soup", "Garden eggs", "Zobo"],
    color: "#C0392B",
    icon: "droplet",
  },
  {
    name: "Folate",
    recommended: 600,
    unit: "μg/day",
    description: "Prevents neural tube defects. Most critical in the first trimester.",
    africanSources: ["Tubaani", "Brown beans", "Spinach", "Ugu leaves", "Avocado", "Moin Moin"],
    color: "#27AE60",
    icon: "heart",
  },
  {
    name: "Calcium",
    recommended: 1000,
    unit: "mg/day",
    description: "Builds baby's bones and teeth. Also protects your own bone density.",
    africanSources: ["Fish with soft bones", "Egusi", "Dark leafy greens", "Sardines", "Groundnuts"],
    color: "#2980B9",
    icon: "shield",
  },
  {
    name: "Protein",
    recommended: 71,
    unit: "g/day",
    description: "Supports baby's growth, uterus and breast tissue development.",
    africanSources: ["Grilled tilapia", "Kenkey & fish", "Waakye", "Moin Moin", "Beans", "Eggs"],
    color: "#8E44AD",
    icon: "award",
  },
  {
    name: "Omega-3",
    recommended: 200,
    unit: "mg DHA/day",
    description: "Essential for baby's brain and eye development.",
    africanSources: ["Tilapia", "Catfish", "Mackerel", "Sardines", "Light soup with fish", "Kenkey & fish"],
    color: "#1ABC9C",
    icon: "activity",
  },
  {
    name: "Vitamin C",
    recommended: 85,
    unit: "mg/day",
    description: "Boosts iron absorption and immune system.",
    africanSources: ["Papaya", "Mango", "Pineapple", "Fresh tomatoes", "Watermelon"],
    color: "#F39C12",
    icon: "sun",
  },
];

const PREGNANCY_TIPS_NUTRITION = [
  { title: "Stay Hydrated", desc: "Drink 8-10 glasses of room-temperature water daily. Fresh coconut water provides excellent electrolytes.", icon: "droplet" as const },
  { title: "Eat Small, Frequent Meals", desc: "5-6 small meals help reduce nausea and maintain energy for your busy working day.", icon: "clock" as const },
  { title: "Cook with Red Palm Oil", desc: "Red palm oil is rich in beta-carotene (Vitamin A) which supports eye and immune health.", icon: "star" as const },
  { title: "Always Cook Meat Through", desc: "Ensure all meat, poultry, and fish are cooked completely to the bone to avoid listeria.", icon: "check-circle" as const },
  { title: "Include Fermented Foods", desc: "Ogi, dawadawa and fermented gari support gut health and improve nutrient absorption.", icon: "smile" as const },
];

function NutrientCard({ nutrient, weeklyAvgIron, weeklyAvgFolate, weeklyAvgProtein }: {
  nutrient: NutrientGuide;
  weeklyAvgIron: number;
  weeklyAvgFolate: number;
  weeklyAvgProtein: number;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const current = nutrient.name === "Iron" ? weeklyAvgIron : nutrient.name === "Folate" ? weeklyAvgFolate : nutrient.name === "Protein" ? weeklyAvgProtein : null;
  const progress = current ? Math.min(current / nutrient.recommended, 1) : 0;

  return (
    <TouchableOpacity style={styles.nutrientCard} onPress={() => setExpanded((e) => !e)} activeOpacity={0.85}>
      <View style={styles.nutrientCardTop}>
        <View style={[styles.nutrientIcon, { backgroundColor: nutrient.color + "18" }]}>
          <Feather name={nutrient.icon} size={18} color={nutrient.color} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.nutrientTitleRow}>
            <Text style={styles.nutrientCardName}>{nutrient.name}</Text>
            <Text style={[styles.nutrientTarget, { color: nutrient.color }]}>{nutrient.recommended} {nutrient.unit}</Text>
          </View>
          {current !== null && (
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progress * 100}%`, backgroundColor: nutrient.color }]} />
            </View>
          )}
        </View>
        <Feather name={expanded ? "chevron-up" : "chevron-down"} size={14} color={C.textSecondary} style={{ marginLeft: 8 }} />
      </View>
      {expanded && (
        <View style={styles.expandedContent}>
          <Text style={styles.nutrientDesc}>{nutrient.description}</Text>
          <Text style={styles.sourcesTitle}>African food sources:</Text>
          <View style={styles.sourcesRow}>
            {nutrient.africanSources.map((s) => (
              <View key={s} style={[styles.sourceTag, { backgroundColor: nutrient.color + "12" }]}>
                <Text style={[styles.sourceTagText, { color: nutrient.color }]}>{s}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function NutritionScreen() {
  const insets = useSafeAreaInsets();
  const { weeklyPlan, userProfile, updateProfile } = useMealPlan();
  const [activeSection, setActiveSection] = useState<"nutrients" | "tips" | "avoid">("nutrients");

  const weeklyAvgIron = weeklyPlan.length > 0
    ? weeklyPlan.reduce((acc, day) => acc + [day.breakfast, day.lunch, day.dinner, day.snack].reduce((s, m) => s + m.iron, 0), 0) / weeklyPlan.length
    : 0;
  const weeklyAvgFolate = weeklyPlan.length > 0
    ? weeklyPlan.reduce((acc, day) => acc + [day.breakfast, day.lunch, day.dinner, day.snack].reduce((s, m) => s + m.folate, 0), 0) / weeklyPlan.length
    : 0;
  const weeklyAvgProtein = weeklyPlan.length > 0
    ? weeklyPlan.reduce((acc, day) => acc + [day.breakfast, day.lunch, day.dinner, day.snack].reduce((s, m) => s + m.protein, 0), 0) / weeklyPlan.length
    : 0;

  const topPt = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: topPt, paddingBottom: Platform.OS === "web" ? 134 : 100, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Nutrition Guide</Text>
        <Text style={styles.pageSubtitle}>Pregnancy nutrition for African women</Text>
      </View>

      <View style={styles.weekSlider}>
        <Text style={styles.weekTitle}>Pregnancy Week</Text>
        <View style={styles.weekControls}>
          <TouchableOpacity onPress={() => updateProfile({ pregnancyWeek: Math.max(1, userProfile.pregnancyWeek - 1) })} style={styles.weekBtn}>
            <Feather name="minus" size={16} color="#fff" />
          </TouchableOpacity>
          <View style={styles.weekDisplay}>
            <Text style={styles.weekNum}>{userProfile.pregnancyWeek}</Text>
            <Text style={styles.weekLabel}>weeks</Text>
          </View>
          <TouchableOpacity onPress={() => updateProfile({ pregnancyWeek: Math.min(42, userProfile.pregnancyWeek + 1) })} style={styles.weekBtn}>
            <Feather name="plus" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.sectionTabs}>
        {([
          { key: "nutrients", label: "Nutrients" },
          { key: "tips", label: "Health Tips" },
          { key: "avoid", label: "Avoid" },
        ] as const).map((t) => (
          <TouchableOpacity
            key={t.key}
            onPress={() => setActiveSection(t.key)}
            style={[styles.sectionTab, activeSection === t.key && styles.sectionTabActive]}
            activeOpacity={0.8}
          >
            <Text style={[styles.sectionTabText, activeSection === t.key && styles.sectionTabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeSection === "nutrients" && (
        <>
          <Text style={styles.sectionTitle}>Key Nutrients</Text>
          {PREGNANCY_NUTRIENTS.map((n) => (
            <NutrientCard key={n.name} nutrient={n} weeklyAvgIron={weeklyAvgIron} weeklyAvgFolate={weeklyAvgFolate} weeklyAvgProtein={weeklyAvgProtein} />
          ))}
        </>
      )}

      {activeSection === "tips" && (
        <>
          <Text style={styles.sectionTitle}>Healthy Habits</Text>
          {PREGNANCY_TIPS.healthy.map((tip, i) => (
            <View key={i} style={[styles.tipCard, { borderLeftColor: C.secondary }]}>
              <Feather name="check-circle" size={16} color={C.secondary} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Danger Warnings</Text>
          {PREGNANCY_TIPS.dangerous.map((tip, i) => (
            <View key={i} style={[styles.tipCard, { borderLeftColor: "#C0392B", backgroundColor: "#FDECEA10" }]}>
              <Feather name="alert-octagon" size={16} color="#C0392B" />
              <Text style={[styles.tipText, { color: "#B71C1C" }]}>{tip}</Text>
            </View>
          ))}
          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Daily Wellness Tips</Text>
          {PREGNANCY_TIPS_NUTRITION.map((tip, idx) => (
            <View key={idx} style={styles.nutritionTipCard}>
              <View style={styles.tipIconBox}>
                <Feather name={tip.icon} size={18} color={C.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.nutritionTipTitle}>{tip.title}</Text>
                <Text style={styles.nutritionTipDesc}>{tip.desc}</Text>
              </View>
            </View>
          ))}
        </>
      )}

      {activeSection === "avoid" && (
        <>
          <View style={styles.avoidBanner}>
            <Feather name="alert-triangle" size={20} color="#C0392B" />
            <Text style={styles.avoidBannerText}>Strictly Avoid During Pregnancy</Text>
          </View>
          {ARTIFICIAL_WARNINGS.strict_avoid.map((item, i) => (
            <View key={i} style={styles.avoidCard}>
              <Feather name="x-circle" size={16} color="#C0392B" />
              <Text style={styles.avoidCardText}>{item}</Text>
            </View>
          ))}
          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Organic Alternatives</Text>
          {ARTIFICIAL_WARNINGS.organic_alternatives.map((item, i) => (
            <View key={i} style={styles.altCard}>
              <Feather name="check-circle" size={16} color={C.secondary} />
              <Text style={styles.altCardText}>{item}</Text>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  pageHeader: { marginBottom: 16, paddingTop: 12 },
  pageTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: C.text },
  pageSubtitle: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", marginTop: 2 },
  weekSlider: { backgroundColor: C.primary, borderRadius: 16, padding: 20, marginBottom: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  weekTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  weekControls: { flexDirection: "row", alignItems: "center", gap: 12 },
  weekBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  weekDisplay: { alignItems: "center" },
  weekNum: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#fff", lineHeight: 30 },
  weekLabel: { fontSize: 11, color: "rgba(255,255,255,0.8)", fontFamily: "Inter_400Regular" },
  sectionTabs: { flexDirection: "row", backgroundColor: C.surfaceSecondary, borderRadius: 12, padding: 4, marginBottom: 16, gap: 4 },
  sectionTab: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: "center" },
  sectionTabActive: { backgroundColor: C.primary },
  sectionTabText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.textSecondary },
  sectionTabTextActive: { color: "#fff" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text, marginBottom: 12 },
  nutrientCard: { backgroundColor: C.surface, borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: C.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 1 },
  nutrientCardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  nutrientIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  nutrientTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  nutrientCardName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  nutrientTarget: { fontSize: 12, fontFamily: "Inter_500Medium" },
  progressBarBg: { height: 4, backgroundColor: C.border, borderRadius: 2, overflow: "hidden" },
  progressBarFill: { height: "100%", borderRadius: 2 },
  expandedContent: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border },
  nutrientDesc: { fontSize: 13, color: C.text, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 10 },
  sourcesTitle: { fontSize: 12, color: C.textSecondary, fontFamily: "Inter_600SemiBold", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  sourcesRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  sourceTag: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  sourceTagText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  tipCard: { backgroundColor: C.surface, borderRadius: 12, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "flex-start", gap: 12, borderLeftWidth: 3, shadowColor: C.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  tipText: { fontSize: 14, color: C.text, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 20 },
  nutritionTipCard: { backgroundColor: C.surface, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "flex-start", gap: 12 },
  tipIconBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.primary + "15", alignItems: "center", justifyContent: "center" },
  nutritionTipTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 3 },
  nutritionTipDesc: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", lineHeight: 18 },
  avoidBanner: { backgroundColor: "#FDECEA", borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12, borderWidth: 1, borderColor: "#C0392B30" },
  avoidBannerText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#C0392B" },
  avoidCard: { backgroundColor: "#FFF5F5", borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "flex-start", gap: 10 },
  avoidCardText: { fontSize: 14, color: "#B71C1C", fontFamily: "Inter_500Medium", flex: 1, lineHeight: 19 },
  altCard: { backgroundColor: "#F0FBF4", borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 10 },
  altCardText: { fontSize: 14, color: "#1B5E20", fontFamily: "Inter_500Medium", flex: 1 },
});
