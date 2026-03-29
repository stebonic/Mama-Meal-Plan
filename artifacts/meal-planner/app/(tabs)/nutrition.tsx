import { Feather } from "@expo/vector-icons";
import React from "react";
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
    africanSources: ["Egusi soup", "Efo riro", "Afang soup", "Bitterleaf soup", "Garden eggs", "Zobo"],
    color: "#C0392B",
    icon: "droplet",
  },
  {
    name: "Folate",
    recommended: 600,
    unit: "μg/day",
    description: "Prevents neural tube defects. Most critical in the first trimester.",
    africanSources: ["Brown beans", "Spinach", "Ugu leaves", "Avocado", "Moin Moin", "Akara"],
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
    africanSources: ["Grilled fish", "Chicken", "Moin Moin", "Akara", "Egusi", "Beans", "Eggs"],
    color: "#8E44AD",
    icon: "award",
  },
  {
    name: "Omega-3",
    recommended: 200,
    unit: "mg DHA/day",
    description: "Essential for baby's brain and eye development.",
    africanSources: ["Tilapia", "Catfish", "Mackerel", "Sardines", "Light soup with fish"],
    color: "#1ABC9C",
    icon: "activity",
  },
  {
    name: "Vitamin C",
    recommended: 85,
    unit: "mg/day",
    description: "Boosts iron absorption and immune system. Helps wound healing.",
    africanSources: ["Papaya", "Mango", "Pineapple", "Fresh tomatoes", "Bell peppers", "Watermelon"],
    color: "#F39C12",
    icon: "sun",
  },
];

const PREGNANCY_TIPS = [
  {
    title: "Stay Hydrated",
    desc: "Drink 8-10 glasses of water daily. Coconut water and zobo (hibiscus) are great alternatives.",
    icon: "droplet" as const,
  },
  {
    title: "Eat Small, Frequent Meals",
    desc: "5-6 small meals help reduce nausea and maintain energy for your busy day.",
    icon: "clock" as const,
  },
  {
    title: "Cook with Palm Oil",
    desc: "Red palm oil is rich in beta-carotene (Vitamin A) which supports eye and immune health.",
    icon: "star" as const,
  },
  {
    title: "Avoid Raw Foods",
    desc: "Always cook meats and fish thoroughly. Avoid raw eggs and unpasteurised dairy.",
    icon: "alert-triangle" as const,
  },
  {
    title: "Include Fermented Foods",
    desc: "Ogi and dawadawa support gut health and improve nutrient absorption.",
    icon: "smile" as const,
  },
];

function NutrientCard({ nutrient, weeklyAvgIron, weeklyAvgFolate, weeklyAvgProtein }: {
  nutrient: NutrientGuide;
  weeklyAvgIron: number;
  weeklyAvgFolate: number;
  weeklyAvgProtein: number;
}) {
  const [expanded, setExpanded] = React.useState(false);

  const current = nutrient.name === "Iron"
    ? weeklyAvgIron
    : nutrient.name === "Folate"
    ? weeklyAvgFolate
    : nutrient.name === "Protein"
    ? weeklyAvgProtein
    : null;

  const progress = current ? Math.min(current / nutrient.recommended, 1) : 0;

  return (
    <TouchableOpacity
      style={styles.nutrientCard}
      onPress={() => setExpanded((e) => !e)}
      activeOpacity={0.85}
    >
      <View style={styles.nutrientCardTop}>
        <View style={[styles.nutrientIcon, { backgroundColor: nutrient.color + "18" }]}>
          <Feather name={nutrient.icon} size={18} color={nutrient.color} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.nutrientTitleRow}>
            <Text style={styles.nutrientCardName}>{nutrient.name}</Text>
            <Text style={[styles.nutrientTarget, { color: nutrient.color }]}>
              {nutrient.recommended} {nutrient.unit}
            </Text>
          </View>
          {current !== null && (
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progress * 100}%`, backgroundColor: nutrient.color },
                ]}
              />
            </View>
          )}
        </View>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={14}
          color={C.textSecondary}
          style={{ marginLeft: 8 }}
        />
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

  const weeklyAvgIron = weeklyPlan.length > 0
    ? weeklyPlan.reduce((acc, day) => {
        return acc + [day.breakfast, day.lunch, day.dinner, day.snack].reduce((s, m) => s + m.iron, 0);
      }, 0) / weeklyPlan.length
    : 0;

  const weeklyAvgFolate = weeklyPlan.length > 0
    ? weeklyPlan.reduce((acc, day) => {
        return acc + [day.breakfast, day.lunch, day.dinner, day.snack].reduce((s, m) => s + m.folate, 0);
      }, 0) / weeklyPlan.length
    : 0;

  const weeklyAvgProtein = weeklyPlan.length > 0
    ? weeklyPlan.reduce((acc, day) => {
        return acc + [day.breakfast, day.lunch, day.dinner, day.snack].reduce((s, m) => s + m.protein, 0);
      }, 0) / weeklyPlan.length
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
          <TouchableOpacity
            onPress={() => updateProfile({ pregnancyWeek: Math.max(1, userProfile.pregnancyWeek - 1) })}
            style={styles.weekBtn}
          >
            <Feather name="minus" size={16} color={C.primary} />
          </TouchableOpacity>
          <View style={styles.weekDisplay}>
            <Text style={styles.weekNum}>{userProfile.pregnancyWeek}</Text>
            <Text style={styles.weekLabel}>weeks</Text>
          </View>
          <TouchableOpacity
            onPress={() => updateProfile({ pregnancyWeek: Math.min(42, userProfile.pregnancyWeek + 1) })}
            style={styles.weekBtn}
          >
            <Feather name="plus" size={16} color={C.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Key Nutrients</Text>
      {PREGNANCY_NUTRIENTS.map((n) => (
        <NutrientCard
          key={n.name}
          nutrient={n}
          weeklyAvgIron={weeklyAvgIron}
          weeklyAvgFolate={weeklyAvgFolate}
          weeklyAvgProtein={weeklyAvgProtein}
        />
      ))}

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Pregnancy Tips</Text>
      {PREGNANCY_TIPS.map((tip, idx) => (
        <View key={idx} style={styles.tipCard}>
          <View style={styles.tipIconBox}>
            <Feather name={tip.icon} size={18} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>{tip.title}</Text>
            <Text style={styles.tipDesc}>{tip.desc}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  pageHeader: {
    marginBottom: 20,
    paddingTop: 12,
  },
  pageTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  pageSubtitle: {
    fontSize: 13,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  weekSlider: {
    backgroundColor: C.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  weekTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  weekControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  weekBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  weekDisplay: {
    alignItems: "center",
  },
  weekNum: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    lineHeight: 30,
  },
  weekLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
    fontFamily: "Inter_400Regular",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: C.text,
    marginBottom: 12,
  },
  nutrientCard: {
    backgroundColor: C.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  },
  nutrientCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  nutrientIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  nutrientTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  nutrientCardName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
  },
  nutrientTarget: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  progressBarBg: {
    height: 4,
    backgroundColor: C.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 2,
  },
  expandedContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  nutrientDesc: {
    fontSize: 13,
    color: C.text,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
    marginBottom: 10,
  },
  sourcesTitle: {
    fontSize: 12,
    color: C.textSecondary,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sourcesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  sourceTag: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  sourceTagText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  tipCard: {
    backgroundColor: C.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  tipIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.primary + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  tipTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
    marginBottom: 3,
  },
  tipDesc: {
    fontSize: 13,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
});
