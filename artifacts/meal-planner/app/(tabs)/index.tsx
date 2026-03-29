import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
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
  analyzeSnack,
} from "@/constants/pregnancyData";
import {
  getMilestoneForWeek,
  formatDate,
  computeANCDates,
} from "@/constants/babyDevelopment";
import { useMealPlan } from "@/context/MealPlanContext";
import { useNotifications } from "@/hooks/useNotifications";

const C = Colors.light;

// ─── Baby development card ────────────────────────────────────────────────────

function BabyCard({ gestationalWeeks }: { gestationalWeeks: number }) {
  const milestone = getMilestoneForWeek(gestationalWeeks);
  return (
    <View style={styles.babyCard}>
      <View style={styles.babyCardHeader}>
        <View style={styles.babyIconBox}>
          <Text style={styles.babyIcon}>👶</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.babyCardWeek}>Week {gestationalWeeks} • Baby is the size of {milestone.sizeComparison}</Text>
          <Text style={styles.babyCardTitle}>What's happening right now</Text>
        </View>
      </View>
      <Text style={styles.babyCardUpdate}>{milestone.babyUpdate}</Text>
      <View style={styles.babyNutrientBox}>
        <View style={styles.babyNutrientRow}>
          <Feather name="zap" size={14} color={C.accent} />
          <Text style={styles.babyNutrientName}>{milestone.criticalNutrient}</Text>
        </View>
        <Text style={styles.babyNutrientReason}>{milestone.nutrientReason}</Text>
      </View>
      <View style={styles.babaMamaNoteBox}>
        <Text style={styles.babaMamaNoteText}>{milestone.mamaNote}</Text>
      </View>
    </View>
  );
}

// ─── Pregnancy progress bar ───────────────────────────────────────────────────

function PregnancyProgress({ stats }: { stats: NonNullable<ReturnType<typeof useMealPlan>["computedStats"]> }) {
  const { gestationalWeeks, gestationalDays, edd, daysUntilDue, percentComplete } = stats;

  return (
    <View style={styles.progressCard}>
      <View style={styles.progressRow}>
        <View>
          <Text style={styles.progressWeeks}>Week {gestationalWeeks}+{gestationalDays}</Text>
          <Text style={styles.progressLabel}>Gestational age</Text>
        </View>
        <View style={styles.progressDivider} />
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.progressEDD}>{formatDate(edd)}</Text>
          <Text style={styles.progressLabel}>{daysUntilDue} days until due date</Text>
        </View>
      </View>
      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${percentComplete}%` }]} />
      </View>
      <Text style={styles.progressPercent}>{percentComplete}% of pregnancy complete</Text>
    </View>
  );
}

// ─── Next ANC visit card ──────────────────────────────────────────────────────

function NextVisitCard({ lmpDate }: { lmpDate: string }) {
  const visits = computeANCDates(lmpDate);
  const nextVisit = visits.find((v) => v.isNext);
  if (!nextVisit) return null;

  const daysAway = Math.ceil((nextVisit.scheduledDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <View style={styles.nextVisitCard}>
      <View style={styles.nextVisitHeader}>
        <Feather name="map-pin" size={16} color="#fff" />
        <Text style={styles.nextVisitTitle}>Next Hospital Visit</Text>
        <View style={styles.nextVisitBadge}>
          <Text style={styles.nextVisitBadgeText}>in {daysAway} days</Text>
        </View>
      </View>
      <Text style={styles.nextVisitLabel}>{nextVisit.label}</Text>
      <Text style={styles.nextVisitDate}>{formatDate(nextVisit.scheduledDate)}</Text>
      <Text style={styles.nextVisitPurpose}>{nextVisit.purpose[0]}</Text>
    </View>
  );
}

// ─── Hydration Tracker ────────────────────────────────────────────────────────

function HydrationTracker() {
  const { waterGlasses, waterGoalGlasses, logWaterGlass, removeWaterGlass, resetWaterForDay } = useMealPlan();
  const [showRule, setShowRule] = useState(false);
  const progress = Math.min(waterGlasses / waterGoalGlasses, 1);
  const ml = waterGlasses * HYDRATION_GUIDELINES.glass_size_ml;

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
        <Text style={styles.hydrationGoal}>/ {HYDRATION_GUIDELINES.daily_goal_ml}ml goal</Text>
      </View>
      <View style={styles.progressBarBg2}>
        <View style={[styles.progressBarFill2, { width: `${progress * 100}%`, backgroundColor: progress >= 1 ? C.secondary : "#2980B9" }]} />
      </View>
      <View style={styles.glassesRow}>
        {Array.from({ length: waterGoalGlasses }).map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); if (i >= waterGlasses) logWaterGlass(); else removeWaterGlass(); }}
            activeOpacity={0.7}
          >
            <Text style={{ fontSize: 20, opacity: i < waterGlasses ? 1 : 0.2 }}>💧</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.hydrationBtnRow}>
        <TouchableOpacity style={styles.hydrationBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); logWaterGlass(); }} activeOpacity={0.8}>
          <Feather name="plus" size={14} color="#fff" />
          <Text style={styles.hydrationBtnText}>Log Glass</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.hydrationBtnSecondary} onPress={resetWaterForDay} activeOpacity={0.8}>
          <Text style={styles.hydrationBtnSecondaryText}>Reset</Text>
        </TouchableOpacity>
      </View>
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

  function handleClose() { setInput(""); setResult(null); onClose(); }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHandle} />
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Snack Check-In</Text>
          <TouchableOpacity onPress={handleClose}><Feather name="x" size={22} color={C.textSecondary} /></TouchableOpacity>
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
              <Text style={styles.snackWarningTitle}>{result.type === "high_sugar" ? "High Sugar Alert" : "High Sodium Alert"}</Text>
            </View>
            <Text style={styles.snackWarningMsg}>{result.message}</Text>
            <Text style={styles.snackAltTitle}>Healthy alternatives for baby:</Text>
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
  const { weeklyPlan, userProfile, generateWeeklyPlan, currentTrimester, computedStats } = useMealPlan();
  const [snackModalVisible, setSnackModalVisible] = useState(false);

  useNotifications(() => setSnackModalVisible(true));

  const todayPlan = weeklyPlan[0];
  const gestationalWeeks = computedStats?.gestationalWeeks ?? userProfile.pregnancyWeek;

  const trimesterLabel =
    currentTrimester === 1 ? "First Trimester" :
    currentTrimester === 2 ? "Second Trimester" : "Third Trimester";

  const trimesterColor =
    currentTrimester === 1 ? "#E8906A" :
    currentTrimester === 2 ? "#52B788" : "#D4A017";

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
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Good morning,</Text>
            <Text style={styles.name}>{userProfile.name} 🌿</Text>
            <View style={[styles.trimesterPill, { backgroundColor: trimesterColor + "20", borderColor: trimesterColor }]}>
              <Text style={[styles.trimesterPillText, { color: trimesterColor }]}>{trimesterLabel}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => router.push("/onboarding")} style={styles.editProfileBtn}>
            <Feather name="edit-2" size={16} color={C.textSecondary} />
          </TouchableOpacity>
        </View>

        {computedStats && (
          <View style={styles.section}>
            <PregnancyProgress stats={computedStats} />
          </View>
        )}

        <View style={styles.section}>
          <BabyCard gestationalWeeks={gestationalWeeks} />
        </View>

        {userProfile.lmpDate && (
          <View style={styles.section}>
            <NextVisitCard lmpDate={userProfile.lmpDate} />
          </View>
        )}

        <Image
          source={require("@/assets/images/meal-hero.png")}
          style={styles.heroImage}
          resizeMode="cover"
        />

        {todayPlan && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today's Meals for Baby</Text>
              <Text style={styles.sectionDay}>{new Date().toLocaleDateString("en-GH", { weekday: "long" })}</Text>
            </View>
            <Text style={styles.mealsBabyNote}>
              Planned for your baby's developmental needs at week {gestationalWeeks}, not your cravings.
            </Text>
            <View style={styles.mealsGrid}>
              {[
                { emoji: "🌅", label: "Breakfast", meal: todayPlan.breakfast },
                { emoji: "☀️", label: "Lunch", meal: todayPlan.lunch },
                { emoji: "🌙", label: "Dinner", meal: todayPlan.dinner },
                { emoji: "🍎", label: "Snack", meal: todayPlan.snack },
              ].map(({ emoji, label, meal }) => (
                <TouchableOpacity key={label} style={styles.mealCard} onPress={() => router.push("/(tabs)/menu")} activeOpacity={0.8}>
                  <Text style={styles.mealEmoji}>{emoji}</Text>
                  <Text style={styles.mealTime}>{label}</Text>
                  <Text style={styles.mealName}>{meal.name}</Text>
                  {meal.trimesterSource && <Text style={styles.mealApproved}>✓ T{currentTrimester} approved</Text>}
                  <Text style={styles.mealCal}>{meal.calories} kcal</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={[styles.section, { marginBottom: 0 }]}>
          <Text style={styles.sectionTitle}>Baby's Daily Nutrition</Text>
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
          <TouchableOpacity style={styles.snackCheckinBtn} onPress={() => setSnackModalVisible(true)} activeOpacity={0.85}>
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
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  greeting: { fontSize: 15, color: C.textSecondary, fontFamily: "Inter_400Regular" },
  name: { fontSize: 26, fontFamily: "Inter_700Bold", color: C.text, marginTop: 2, marginBottom: 6 },
  trimesterPill: { alignSelf: "flex-start", borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  trimesterPillText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  editProfileBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border },
  section: { marginHorizontal: 20, marginBottom: 20 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  sectionDay: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular" },
  mealsBabyNote: { fontSize: 12, color: C.textSecondary, fontFamily: "Inter_400Regular", fontStyle: "italic", marginBottom: 10, lineHeight: 17 },
  heroImage: { marginHorizontal: 20, width: "auto", height: 160, borderRadius: 16, marginBottom: 20 },
  // Pregnancy progress
  progressCard: { backgroundColor: C.surface, borderRadius: 16, padding: 16, shadowColor: C.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  progressRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  progressWeeks: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.primary },
  progressLabel: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_400Regular", marginTop: 2 },
  progressDivider: { width: 1, height: 36, backgroundColor: C.border, marginHorizontal: 16 },
  progressEDD: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, textAlign: "right" },
  progressBarBg: { height: 8, backgroundColor: C.border, borderRadius: 4, overflow: "hidden", marginBottom: 6 },
  progressBarFill: { height: "100%", borderRadius: 4, backgroundColor: C.primary },
  progressPercent: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_400Regular" },
  // Baby card
  babyCard: { backgroundColor: "#1B5E20", borderRadius: 16, padding: 18, gap: 12 },
  babyCardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  babyIconBox: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  babyIcon: { fontSize: 24 },
  babyCardWeek: { fontSize: 11, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_500Medium", marginBottom: 2 },
  babyCardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  babyCardUpdate: { fontSize: 14, color: "rgba(255,255,255,0.9)", fontFamily: "Inter_400Regular", lineHeight: 20 },
  babyNutrientBox: { backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 10, padding: 12, gap: 6 },
  babyNutrientRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  babyNutrientName: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.accent },
  babyNutrientReason: { fontSize: 13, color: "rgba(255,255,255,0.85)", fontFamily: "Inter_400Regular", lineHeight: 18 },
  babaMamaNoteBox: { backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 10, padding: 12, borderLeftWidth: 3, borderLeftColor: C.accent },
  babaMamaNoteText: { fontSize: 13, color: "rgba(255,255,255,0.9)", fontFamily: "Inter_500Medium", lineHeight: 18, fontStyle: "italic" },
  // Next visit
  nextVisitCard: { backgroundColor: C.primary, borderRadius: 14, padding: 16, gap: 4 },
  nextVisitHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  nextVisitTitle: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  nextVisitBadge: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  nextVisitBadgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  nextVisitLabel: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold" },
  nextVisitDate: { color: "rgba(255,255,255,0.85)", fontSize: 13, fontFamily: "Inter_500Medium" },
  nextVisitPurpose: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 },
  // Meals
  mealsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  mealCard: { width: "47.5%", backgroundColor: C.surface, borderRadius: 14, padding: 14, shadowColor: C.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 2 },
  mealEmoji: { fontSize: 22, marginBottom: 6 },
  mealTime: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 4 },
  mealName: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 3 },
  mealApproved: { fontSize: 10, color: C.secondary, fontFamily: "Inter_500Medium", marginBottom: 3 },
  mealCal: { fontSize: 12, color: C.primary, fontFamily: "Inter_500Medium" },
  // Nutrients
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
  progressBarBg2: { height: 8, backgroundColor: C.border, borderRadius: 4, overflow: "hidden", marginBottom: 12 },
  progressBarFill2: { height: "100%", borderRadius: 4 },
  glassesRow: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginBottom: 12 },
  hydrationBtnRow: { flexDirection: "row", gap: 10 },
  hydrationBtn: { flex: 1, backgroundColor: "#2980B9", borderRadius: 12, paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  hydrationBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  hydrationBtnSecondary: { backgroundColor: C.surfaceSecondary, borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  hydrationBtnSecondaryText: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_500Medium" },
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
});
