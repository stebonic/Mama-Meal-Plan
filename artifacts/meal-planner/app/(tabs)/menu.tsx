import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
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
import { SafetyResult, checkFoodSafety } from "@/constants/pregnancyData";
import { DayPlan, Meal, Trimester, useMealPlan } from "@/context/MealPlanContext";

const C = Colors.light;

const TYPE_COLORS: Record<string, string> = {
  Breakfast: "#E8906A",
  Lunch: "#52B788",
  Dinner: "#5B8FD4",
  Snack: "#D4A017",
};

// ─── Safety feedback banner ───────────────────────────────────────────────────

function SafetyBanner({ result }: { result: SafetyResult | null }) {
  if (!result || result.level === "ok") return null;
  const isDanger = result.level === "dangerous";
  return (
    <View style={[styles.safetyBanner, { backgroundColor: isDanger ? "#FDECEA" : "#FFF8E1", borderColor: isDanger ? "#C0392B" : "#F39C12" }]}>
      <Feather name={isDanger ? "alert-octagon" : "alert-triangle"} size={16} color={isDanger ? "#C0392B" : "#F39C12"} />
      <Text style={[styles.safetyBannerText, { color: isDanger ? "#B71C1C" : "#7B4F00" }]}>
        {result.message}
      </Text>
    </View>
  );
}

// ─── Meal swap input ──────────────────────────────────────────────────────────

function MealSwapInput({ dayIndex }: { dayIndex: number }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<SafetyResult | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function handleCheck() {
    if (!input.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const safety = checkFoodSafety(input);
    setResult(safety);
    setSubmitted(true);
    if (safety.level === "ok") {
      Alert.alert("Looks Good!", `"${input}" appears safe to eat during pregnancy. Enjoy!`);
      setInput("");
      setResult(null);
      setSubmitted(false);
    }
  }

  return (
    <View style={styles.swapContainer}>
      <Text style={styles.swapLabel}>Swap a meal — safety check</Text>
      <View style={styles.swapRow}>
        <TextInput
          style={styles.swapInput}
          placeholder="Enter a food to check..."
          placeholderTextColor={C.textSecondary}
          value={input}
          onChangeText={(t) => { setInput(t); setSubmitted(false); setResult(null); }}
          returnKeyType="done"
          onSubmitEditing={handleCheck}
        />
        <TouchableOpacity style={styles.swapBtn} onPress={handleCheck} activeOpacity={0.8}>
          <Feather name="shield" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
      {submitted && <SafetyBanner result={result} />}
    </View>
  );
}

// ─── Meal row ─────────────────────────────────────────────────────────────────

function MealRow({ meal, type }: { meal: Meal; type: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <TouchableOpacity
      style={styles.mealRow}
      onPress={() => { Haptics.selectionAsync(); setExpanded((e) => !e); }}
      activeOpacity={0.8}
    >
      <View style={styles.mealRowLeft}>
        <View style={[styles.mealTypeDot, { backgroundColor: TYPE_COLORS[type] }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.mealRowType}>{type}</Text>
          <Text style={styles.mealRowName}>{meal.name}</Text>
          {meal.trimesterSource && (
            <View style={styles.trimApprovedBadge}>
              <Feather name="check-circle" size={10} color={C.secondary} />
              <Text style={styles.trimApprovedText}>Trimester-approved</Text>
            </View>
          )}
          {expanded && (
            <>
              <Text style={styles.mealRowDesc}>{meal.description}</Text>
              <View style={styles.mealMeta}>
                {meal.tags.map((t) => (
                  <View key={t} style={styles.tag}>
                    <Text style={styles.tagText}>{t}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.mealNutrients}>
                <Text style={styles.nutrientText}>{meal.calories} kcal</Text>
                <Text style={styles.nutrientDot}>·</Text>
                <Text style={styles.nutrientText}>{meal.protein}g protein</Text>
                <Text style={styles.nutrientDot}>·</Text>
                <Text style={styles.nutrientText}>{meal.iron}mg iron</Text>
              </View>
            </>
          )}
        </View>
      </View>
      <Feather name={expanded ? "chevron-up" : "chevron-down"} size={16} color={C.textSecondary} />
    </TouchableOpacity>
  );
}

// ─── Day card ─────────────────────────────────────────────────────────────────

function DayCard({ plan, dayIndex, isToday }: { plan: DayPlan; dayIndex: number; isToday: boolean }) {
  return (
    <View style={[styles.dayCard, isToday && styles.dayCardToday]}>
      <View style={styles.dayCardHeader}>
        <Text style={[styles.dayCardTitle, isToday && styles.dayCardTitleToday]}>
          {plan.dayLabel} — {plan.date}
        </Text>
        {isToday && <View style={styles.todayPill}><Text style={styles.todayPillText}>Today</Text></View>}
      </View>
      <MealRow meal={plan.breakfast} type="Breakfast" />
      <MealRow meal={plan.lunch} type="Lunch" />
      <MealRow meal={plan.dinner} type="Dinner" />
      <MealRow meal={plan.snack} type="Snack" />
      <MealSwapInput dayIndex={dayIndex} />
    </View>
  );
}

// ─── Trimester selector ───────────────────────────────────────────────────────

function TrimesterSelector({ current, onChange }: { current: Trimester; onChange: (t: Trimester) => void }) {
  const OPTIONS: { value: Trimester; label: string; weeks: string }[] = [
    { value: 1, label: "1st Trimester", weeks: "Weeks 1–12" },
    { value: 2, label: "2nd Trimester", weeks: "Weeks 13–27" },
    { value: 3, label: "3rd Trimester", weeks: "Weeks 28–42" },
  ];
  return (
    <View style={styles.trimesterSelector}>
      <Text style={styles.trimesterSelectorLabel}>Trimester</Text>
      <View style={styles.trimesterOptions}>
        {OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.trimesterOpt, current === opt.value && styles.trimesterOptActive]}
            onPress={() => { Haptics.selectionAsync(); onChange(opt.value); }}
            activeOpacity={0.8}
          >
            <Text style={[styles.trimesterOptNum, current === opt.value && styles.trimesterOptNumActive]}>
              {opt.value}
            </Text>
            <Text style={[styles.trimesterOptWeeks, current === opt.value && styles.trimesterOptWeeksActive]}>
              {opt.weeks}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const { weeklyPlan, generateWeeklyPlan, currentTrimester, setTrimester } = useMealPlan();
  const [selectedDay, setSelectedDay] = useState(0);

  const topPt = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPt }]}>
      <View style={styles.pageHeader}>
        <View>
          <Text style={styles.pageTitle}>14-Day Menu</Text>
          <Text style={styles.pageSubtitle}>Trimester-approved African meals</Text>
        </View>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); generateWeeklyPlan(); }}
          activeOpacity={0.8}
        >
          <Feather name="refresh-cw" size={16} color={C.primary} />
        </TouchableOpacity>
      </View>

      <TrimesterSelector current={currentTrimester} onChange={setTrimester} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dayPills}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 6 }}
      >
        {weeklyPlan.map((day, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => { Haptics.selectionAsync(); setSelectedDay(idx); }}
            style={[styles.dayPill, selectedDay === idx && styles.dayPillSelected]}
            activeOpacity={0.8}
          >
            <Text style={[styles.dayPillDay, selectedDay === idx && styles.dayPillDaySelected]}>{day.date}</Text>
            <Text style={[styles.dayPillNum, selectedDay === idx && styles.dayPillNumSelected]}>D{idx + 1}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 134 : 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {weeklyPlan.length > 0 && selectedDay < weeklyPlan.length && (
          <DayCard
            plan={weeklyPlan[selectedDay]}
            dayIndex={selectedDay}
            isToday={selectedDay === 0}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  pageHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  pageTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: C.text },
  pageSubtitle: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", marginTop: 2 },
  refreshBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.primaryLight + "20", alignItems: "center", justifyContent: "center" },
  trimesterSelector: { marginHorizontal: 20, marginBottom: 12 },
  trimesterSelectorLabel: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 },
  trimesterOptions: { flexDirection: "row", gap: 8 },
  trimesterOpt: { flex: 1, borderRadius: 12, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.surface, paddingVertical: 10, paddingHorizontal: 8, alignItems: "center" },
  trimesterOptActive: { backgroundColor: C.primary, borderColor: C.primary },
  trimesterOptNum: { fontSize: 20, fontFamily: "Inter_700Bold", color: C.textSecondary },
  trimesterOptNumActive: { color: "#fff" },
  trimesterOptWeeks: { fontSize: 9, color: C.textSecondary, fontFamily: "Inter_400Regular", textAlign: "center", marginTop: 2 },
  trimesterOptWeeksActive: { color: "rgba(255,255,255,0.85)" },
  dayPills: { flexGrow: 0, marginBottom: 12 },
  dayPill: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, alignItems: "center", minWidth: 46 },
  dayPillSelected: { backgroundColor: C.primary, borderColor: C.primary },
  dayPillDay: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.textSecondary },
  dayPillDaySelected: { color: "#fff" },
  dayPillNum: { fontSize: 9, color: C.textSecondary, fontFamily: "Inter_400Regular", marginTop: 1 },
  dayPillNumSelected: { color: "rgba(255,255,255,0.8)" },
  scroll: { flex: 1 },
  dayCard: { backgroundColor: C.surface, borderRadius: 16, padding: 16, shadowColor: C.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  dayCardToday: { borderWidth: 1.5, borderColor: C.primary + "50" },
  dayCardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  dayCardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.textSecondary, flex: 1 },
  dayCardTitleToday: { color: C.primary },
  todayPill: { backgroundColor: C.primary + "20", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  todayPillText: { fontSize: 10, color: C.primary, fontFamily: "Inter_600SemiBold" },
  mealRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.border },
  mealRowLeft: { flex: 1, flexDirection: "row", gap: 10, marginRight: 8 },
  mealTypeDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  mealRowType: { fontSize: 10, color: C.textSecondary, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 2 },
  mealRowName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  trimApprovedBadge: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 3 },
  trimApprovedText: { fontSize: 10, color: C.secondary, fontFamily: "Inter_500Medium" },
  mealRowDesc: { fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular", marginTop: 4, lineHeight: 18 },
  mealMeta: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 6 },
  tag: { backgroundColor: C.primary + "15", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { fontSize: 10, color: C.primary, fontFamily: "Inter_500Medium" },
  mealNutrients: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
  nutrientText: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_400Regular" },
  nutrientDot: { color: C.border },
  swapContainer: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border },
  swapLabel: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 8 },
  swapRow: { flexDirection: "row", gap: 8 },
  swapInput: { flex: 1, backgroundColor: C.surfaceSecondary, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_400Regular", color: C.text, borderWidth: 1, borderColor: C.border },
  swapBtn: { backgroundColor: C.secondary, borderRadius: 10, width: 42, alignItems: "center", justifyContent: "center" },
  safetyBanner: { marginTop: 8, borderRadius: 10, borderWidth: 1.5, padding: 10, flexDirection: "row", alignItems: "flex-start", gap: 8 },
  safetyBannerText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1, lineHeight: 18 },
});
