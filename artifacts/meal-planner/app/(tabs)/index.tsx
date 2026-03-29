import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Image,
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

const TRIMESTER_INFO: Record<string, { label: string; tip: string; color: string }> = {
  "1": {
    label: "First Trimester",
    tip: "Focus on folate-rich foods like beans and leafy greens to support baby's neural tube development.",
    color: "#E8906A",
  },
  "2": {
    label: "Second Trimester",
    tip: "Iron and calcium are key now. Include egusi soup, dark greens and dairy for strong bones.",
    color: "#52B788",
  },
  "3": {
    label: "Third Trimester",
    tip: "Energy and protein needs peak. Eat protein-rich meals like fish and beans every day.",
    color: "#D4A017",
  },
};

function getTrimester(week: number) {
  if (week <= 12) return "1";
  if (week <= 27) return "2";
  return "3";
}

function NutrientBadge({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  return (
    <View style={[styles.nutrientBadge, { backgroundColor: color + "18" }]}>
      <Text style={[styles.nutrientValue, { color }]}>{value}</Text>
      <Text style={styles.nutrientLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { weeklyPlan, userProfile, generateWeeklyPlan } = useMealPlan();

  const todayPlan = weeklyPlan[0];
  const trimesterKey = getTrimester(userProfile.pregnancyWeek);
  const trimesterInfo = TRIMESTER_INFO[trimesterKey];

  const dailyTotals = useMemo(() => {
    if (!todayPlan) return { calories: 0, protein: 0, iron: 0, folate: 0 };
    const meals = [todayPlan.breakfast, todayPlan.lunch, todayPlan.dinner, todayPlan.snack];
    return meals.reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        protein: acc.protein + m.protein,
        iron: acc.iron + m.iron,
        folate: acc.folate + m.folate,
      }),
      { calories: 0, protein: 0, iron: 0, folate: 0 }
    );
  }, [todayPlan]);

  const topPt = Platform.OS === "web" ? 67 : insets.top;
  const bottomPt = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: topPt, paddingBottom: bottomPt + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning,</Text>
          <Text style={styles.name}>{userProfile.name} 🌿</Text>
        </View>
        <View style={styles.weekBadge}>
          <Text style={styles.weekNum}>{userProfile.pregnancyWeek}</Text>
          <Text style={styles.weekLabel}>weeks</Text>
        </View>
      </View>

      <View style={[styles.trimesterCard, { borderLeftColor: trimesterInfo.color }]}>
        <Text style={[styles.trimesterLabel, { color: trimesterInfo.color }]}>
          {trimesterInfo.label}
        </Text>
        <Text style={styles.trimesterTip}>{trimesterInfo.tip}</Text>
      </View>

      <Image
        source={require("@/assets/images/meal-hero.png")}
        style={styles.heroImage}
        resizeMode="cover"
      />

      {todayPlan && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Meals</Text>
            <Text style={styles.sectionDay}>{new Date().toLocaleDateString("en-NG", { weekday: "long" })}</Text>
          </View>

          <View style={styles.mealsGrid}>
            {[
              { emoji: "🌅", label: "Breakfast", meal: todayPlan.breakfast },
              { emoji: "☀️", label: "Lunch", meal: todayPlan.lunch },
              { emoji: "🌙", label: "Dinner", meal: todayPlan.dinner },
              { emoji: "🍎", label: "Snack", meal: todayPlan.snack },
            ].map(({ emoji, label, meal }) => (
              <TouchableOpacity
                key={label}
                style={styles.mealCard}
                onPress={() => router.push("/(tabs)/menu")}
                activeOpacity={0.8}
              >
                <Text style={styles.mealEmoji}>{emoji}</Text>
                <Text style={styles.mealTime}>{label}</Text>
                <Text style={styles.mealName}>{meal.name}</Text>
                <Text style={styles.mealCal}>{meal.calories} kcal</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Nutrition</Text>
        <View style={styles.nutrientsRow}>
          <NutrientBadge
            icon="zap"
            label="Calories"
            value={`${dailyTotals.calories}`}
            color={C.primary}
          />
          <NutrientBadge
            icon="award"
            label="Protein"
            value={`${dailyTotals.protein}g`}
            color={C.secondary}
          />
          <NutrientBadge
            icon="droplet"
            label="Iron"
            value={`${dailyTotals.iron.toFixed(1)}mg`}
            color="#C0392B"
          />
          <NutrientBadge
            icon="heart"
            label="Folate"
            value={`${dailyTotals.folate}μg`}
            color={C.accent}
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.generateBtn}
        onPress={generateWeeklyPlan}
        activeOpacity={0.85}
      >
        <Feather name="refresh-cw" size={18} color="#fff" />
        <Text style={styles.generateBtnText}>Generate New Weekly Menu</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 15,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
  },
  name: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: C.text,
    marginTop: 2,
  },
  weekBadge: {
    backgroundColor: C.primary,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: "center",
  },
  weekNum: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    lineHeight: 26,
  },
  weekLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_400Regular",
  },
  trimesterCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  trimesterLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  trimesterTip: {
    fontSize: 14,
    color: C.text,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  heroImage: {
    marginHorizontal: 20,
    width: "auto",
    height: 160,
    borderRadius: 16,
    marginBottom: 20,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  sectionDay: {
    fontSize: 13,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
  },
  mealsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  mealCard: {
    width: "47.5%",
    backgroundColor: C.surface,
    borderRadius: 14,
    padding: 14,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  mealEmoji: {
    fontSize: 22,
    marginBottom: 6,
  },
  mealTime: {
    fontSize: 11,
    color: C.textSecondary,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  mealName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
    marginBottom: 6,
  },
  mealCal: {
    fontSize: 12,
    color: C.primary,
    fontFamily: "Inter_500Medium",
  },
  nutrientsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  nutrientBadge: {
    flex: 1,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
  },
  nutrientValue: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  nutrientLabel: {
    fontSize: 10,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
  },
  generateBtn: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  generateBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
