import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import {
  HYDRATION_GUIDELINES,
  SNACK_ANALYZER_RULES,
  analyzeSnack,
} from "@/constants/pregnancyData";
import { useMealPlan } from "@/context/MealPlanContext";
import { useNotifications } from "@/hooks/useNotifications";

const C = Colors.light;

const TRIMESTER_INFO: Record<string, { label: string; tip: string; color: string }> = {
  "1": { label: "First Trimester", tip: "Focus on folate-rich foods like beans and leafy greens. Ginger teas can ease morning sickness.", color: "#E8906A" },
  "2": { label: "Second Trimester", tip: "Iron and calcium are key now. Include kontomire stew, dark greens and fish for strong bones.", color: "#52B788" },
  "3": { label: "Third Trimester", tip: "Fibre and protein are critical to prevent constipation. Eat beans, fufu with light soup, and fresh fruits.", color: "#D4A017" },
};

function getTrimester(week: number) {
  if (week <= 12) return "1";
  if (week <= 27) return "2";
  return "3";
}

// ─── Hydration Tracker ────────────────────────────────────────────────────────

function HydrationTracker() {
  const { waterGlasses, waterGoalGlasses, logWaterGlass, removeWaterGlass, resetWaterForDay } = useMealPlan();
  const [showRule, setShowRule] = useState(false);
  const progress = Math.min(waterGlasses / waterGoalGlasses, 1);
  const ml = waterGlasses * HYDRATION_GUIDELINES.glass_size_ml;
  const goalMl = HYDRATION_GUIDELINES.daily_goal_ml;

  return (
    <View style={styles.hydrationCard}>
      <View style={styles.hydrationHeader}>
        <View style={styles.hydrationTitleRow}>
          <Feather name="droplet" size={18} color="#2980B9" />
          <Text style={styles.hydrationTitle}>Daily Hydration</Text>
        </View>
        <TouchableOpacity onPress={() => setShowRule((s) => !s)}>
          <Feather name="info" size={16} color={C.textSecondary} />
        </TouchableOpacity>
      </View>

      {showRule && (
        <View style={styles.tempRuleBox}>
          <Feather name="thermometer" size={14} color="#C0392B" />
          <Text style={styles.tempRuleText}>{HYDRATION_GUIDELINES.strict_temperature_rule}</Text>
        </View>
      )}

      <View style={styles.hydrationProgressRow}>
        <Text style={styles.hydrationMl}>{ml}ml</Text>
        <Text style={styles.hydrationGoal}>/ {goalMl}ml goal</Text>
      </View>

      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${progress * 100}%`, backgroundColor: progress >= 1 ? C.secondary : "#2980B9" }]} />
      </View>

      <View style={styles.glassesRow}>
        {Array.from({ length: waterGoalGlasses }).map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (i >= waterGlasses) logWaterGlass();
              else removeWaterGlass();
            }}
            activeOpacity={0.7}
          >
            <Text style={{ fontSize: 20, opacity: i < waterGlasses ? 1 : 0.2 }}>💧</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.hydrationBtnRow}>
        <TouchableOpacity
          style={styles.hydrationBtn}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); logWaterGlass(); }}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={14} color="#fff" />
          <Text style={styles.hydrationBtnText}>Log Glass</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.hydrationBtnSecondary} onPress={resetWaterForDay} activeOpacity={0.8}>
          <Text style={styles.hydrationBtnSecondaryText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.hydrationTip}>
        {HYDRATION_GUIDELINES.organic_flavor_tips}
      </Text>
    </View>
  );
}

// ─── Snack Analyzer Modal ─────────────────────────────────────────────────────

function SnackAnalyzerModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ReturnType<typeof analyzeSnack> | null>(null);

  function handleAnalyze() {
    if (!input.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setResult(analyzeSnack(input.trim()));
  }

  function handleClose() {
    setInput("");
    setResult(null);
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHandle} />
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Snack Check-In</Text>
          <TouchableOpacity onPress={handleClose}>
            <Feather name="x" size={22} color={C.textSecondary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.modalSubtitle}>What are you snacking on? Let's make sure it's safe for baby.</Text>

        <View style={styles.snackInputRow}>
          <TextInput
            style={styles.snackInput}
            placeholder="e.g. Tiger nuts, biscuit, mango..."
            placeholderTextColor={C.textSecondary}
            value={input}
            onChangeText={(t) => { setInput(t); setResult(null); }}
            returnKeyType="done"
            onSubmitEditing={handleAnalyze}
            autoFocus
          />
          <TouchableOpacity style={styles.snackBtn} onPress={handleAnalyze} activeOpacity={0.8}>
            <Text style={styles.snackBtnText}>Check</Text>
          </TouchableOpacity>
        </View>

        {result && result.type !== "ok" && (
          <View style={styles.snackWarning}>
            <View style={styles.snackWarningHeader}>
              <Feather name="alert-triangle" size={20} color="#C0392B" />
              <Text style={styles.snackWarningTitle}>
                {result.type === "high_sugar" ? "High Sugar Alert" : "High Sodium Alert"}
              </Text>
            </View>
            <Text style={styles.snackWarningMsg}>{result.message}</Text>
            <Text style={styles.snackAltTitle}>Healthy alternatives:</Text>
            {result.alternatives.map((alt, i) => (
              <View key={i} style={styles.snackAltRow}>
                <Feather name="check" size={13} color={C.secondary} />
                <Text style={styles.snackAltText}>{alt}</Text>
              </View>
            ))}
          </View>
        )}

        {result && result.type === "ok" && (
          <View style={styles.snackOk}>
            <Feather name="check-circle" size={24} color={C.secondary} />
            <Text style={styles.snackOkText}>Great choice! "{input}" is a safe, nutritious snack for baby.</Text>
          </View>
        )}

        <Text style={styles.snackGoal}>
          Daily snack limit: 0 high-sugar items · 1 high-sodium item
        </Text>
      </View>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

function NutrientBadge({ label, value, color }: { label: string; value: string; color: string }) {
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
  const { weeklyPlan, userProfile, generateWeeklyPlan, currentTrimester } = useMealPlan();
  const [snackModalVisible, setSnackModalVisible] = useState(false);

  useNotifications(() => setSnackModalVisible(true));

  const todayPlan = weeklyPlan[0];
  const trimesterKey = String(currentTrimester) as "1" | "2" | "3";
  const trimesterInfo = TRIMESTER_INFO[trimesterKey];

  const dailyTotals = useMemo(() => {
    if (!todayPlan) return { calories: 0, protein: 0, iron: 0, folate: 0 };
    const meals = [todayPlan.breakfast, todayPlan.lunch, todayPlan.dinner, todayPlan.snack];
    return meals.reduce(
      (acc, m) => ({ calories: acc.calories + m.calories, protein: acc.protein + m.protein, iron: acc.iron + m.iron, folate: acc.folate + m.folate }),
      { calories: 0, protein: 0, iron: 0, folate: 0 }
    );
  }, [todayPlan]);

  const topPt = Platform.OS === "web" ? 67 : insets.top;

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingTop: topPt, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning,</Text>
            <Text style={styles.name}>{userProfile.name} 🌿</Text>
          </View>
          <View style={[styles.weekBadge, { backgroundColor: trimesterInfo.color }]}>
            <Text style={styles.weekNum}>{userProfile.pregnancyWeek}</Text>
            <Text style={styles.weekLabel}>weeks</Text>
          </View>
        </View>

        <View style={[styles.trimesterCard, { borderLeftColor: trimesterInfo.color }]}>
          <Text style={[styles.trimesterLabel, { color: trimesterInfo.color }]}>
            {trimesterInfo.label} • Trimester {currentTrimester}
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
              <Text style={styles.sectionDay}>{new Date().toLocaleDateString("en-GH", { weekday: "long" })}</Text>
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
                  {meal.trimesterSource && (
                    <Text style={styles.mealApproved}>✓ T{currentTrimester} approved</Text>
                  )}
                  <Text style={styles.mealCal}>{meal.calories} kcal</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={[styles.section, { marginBottom: 0 }]}>
          <Text style={styles.sectionTitle}>Daily Nutrition</Text>
          <View style={styles.nutrientsRow}>
            <NutrientBadge label="Calories" value={`${dailyTotals.calories}`} color={C.primary} />
            <NutrientBadge label="Protein" value={`${dailyTotals.protein}g`} color={C.secondary} />
            <NutrientBadge label="Iron" value={`${dailyTotals.iron.toFixed(1)}mg`} color="#C0392B" />
            <NutrientBadge label="Folate" value={`${dailyTotals.folate}μg`} color={C.accent} />
          </View>
        </View>

        <View style={styles.section}>
          <HydrationTracker />
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.snackCheckinBtn}
            onPress={() => setSnackModalVisible(true)}
            activeOpacity={0.85}
          >
            <Feather name="search" size={18} color="#fff" />
            <View style={{ flex: 1 }}>
              <Text style={styles.snackCheckinTitle}>Snack Analyzer</Text>
              <Text style={styles.snackCheckinSub}>Check if your snack is safe for baby</Text>
            </View>
            <Feather name="chevron-right" size={16} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.generateBtn}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); generateWeeklyPlan(); }}
          activeOpacity={0.85}
        >
          <Feather name="refresh-cw" size={18} color="#fff" />
          <Text style={styles.generateBtnText}>Regenerate 14-Day Menu</Text>
        </TouchableOpacity>
      </ScrollView>

      <SnackAnalyzerModal visible={snackModalVisible} onClose={() => setSnackModalVisible(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  greeting: { fontSize: 15, color: C.textSecondary, fontFamily: "Inter_400Regular" },
  name: { fontSize: 24, fontFamily: "Inter_700Bold", color: C.text, marginTop: 2 },
  weekBadge: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8, alignItems: "center" },
  weekNum: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff", lineHeight: 26 },
  weekLabel: { fontSize: 10, color: "rgba(255,255,255,0.85)", fontFamily: "Inter_400Regular" },
  trimesterCard: { marginHorizontal: 20, marginBottom: 16, backgroundColor: C.surface, borderRadius: 12, padding: 16, borderLeftWidth: 4, shadowColor: C.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  trimesterLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 },
  trimesterTip: { fontSize: 14, color: C.text, fontFamily: "Inter_400Regular", lineHeight: 20 },
  heroImage: { marginHorizontal: 20, width: "auto", height: 160, borderRadius: 16, marginBottom: 20 },
  section: { marginHorizontal: 20, marginBottom: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  sectionDay: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular" },
  mealsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  mealCard: { width: "47.5%", backgroundColor: C.surface, borderRadius: 14, padding: 14, shadowColor: C.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 2 },
  mealEmoji: { fontSize: 22, marginBottom: 6 },
  mealTime: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 4 },
  mealName: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 3 },
  mealApproved: { fontSize: 10, color: C.secondary, fontFamily: "Inter_500Medium", marginBottom: 3 },
  mealCal: { fontSize: 12, color: C.primary, fontFamily: "Inter_500Medium" },
  nutrientsRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  nutrientBadge: { flex: 1, borderRadius: 12, padding: 10, alignItems: "center" },
  nutrientValue: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 2 },
  nutrientLabel: { fontSize: 10, color: C.textSecondary, fontFamily: "Inter_400Regular" },
  // Hydration
  hydrationCard: { backgroundColor: C.surface, borderRadius: 16, padding: 16, shadowColor: C.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  hydrationHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  hydrationTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  hydrationTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text },
  tempRuleBox: { backgroundColor: "#FDECEA", borderRadius: 10, padding: 10, marginBottom: 10, flexDirection: "row", gap: 8, borderWidth: 1, borderColor: "#C0392B40" },
  tempRuleText: { fontSize: 12, color: "#B71C1C", fontFamily: "Inter_500Medium", flex: 1, lineHeight: 17 },
  hydrationProgressRow: { flexDirection: "row", alignItems: "baseline", gap: 6, marginBottom: 8 },
  hydrationMl: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#2980B9" },
  hydrationGoal: { fontSize: 14, color: C.textSecondary, fontFamily: "Inter_400Regular" },
  progressBarBg: { height: 8, backgroundColor: C.border, borderRadius: 4, overflow: "hidden", marginBottom: 12 },
  progressBarFill: { height: "100%", borderRadius: 4 },
  glassesRow: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginBottom: 12 },
  hydrationBtnRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  hydrationBtn: { flex: 1, backgroundColor: "#2980B9", borderRadius: 12, paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  hydrationBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  hydrationBtnSecondary: { backgroundColor: C.surfaceSecondary, borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  hydrationBtnSecondaryText: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_500Medium" },
  hydrationTip: { fontSize: 12, color: C.textSecondary, fontFamily: "Inter_400Regular", fontStyle: "italic", lineHeight: 16 },
  // Snack
  snackCheckinBtn: { backgroundColor: C.secondary, borderRadius: 14, padding: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  snackCheckinTitle: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  snackCheckinSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  generateBtn: { marginHorizontal: 20, marginBottom: 20, backgroundColor: C.primary, borderRadius: 14, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  generateBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  // Modal
  modalContainer: { flex: 1, backgroundColor: C.background, paddingHorizontal: 20, paddingTop: 16 },
  modalHandle: { width: 40, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: "center", marginBottom: 16 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  modalTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.text },
  modalSubtitle: { fontSize: 14, color: C.textSecondary, fontFamily: "Inter_400Regular", marginBottom: 20, lineHeight: 20 },
  snackInputRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  snackInput: { flex: 1, backgroundColor: C.surfaceSecondary, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_400Regular", color: C.text, borderWidth: 1, borderColor: C.border },
  snackBtn: { backgroundColor: C.secondary, borderRadius: 12, paddingHorizontal: 18, alignItems: "center", justifyContent: "center" },
  snackBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  snackWarning: { backgroundColor: "#FDECEA", borderRadius: 14, padding: 16, borderWidth: 1.5, borderColor: "#C0392B40", marginBottom: 16 },
  snackWarningHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  snackWarningTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#B71C1C" },
  snackWarningMsg: { fontSize: 14, color: "#B71C1C", fontFamily: "Inter_500Medium", lineHeight: 20, marginBottom: 12 },
  snackAltTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.textSecondary, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  snackAltRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  snackAltText: { fontSize: 14, color: C.text, fontFamily: "Inter_400Regular" },
  snackOk: { backgroundColor: "#F0FBF4", borderRadius: 14, padding: 16, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1.5, borderColor: C.secondary + "40" },
  snackOkText: { flex: 1, fontSize: 14, color: "#1B5E20", fontFamily: "Inter_500Medium", lineHeight: 20 },
  snackGoal: { marginTop: 20, fontSize: 12, color: C.textSecondary, fontFamily: "Inter_400Regular", textAlign: "center" },
});
