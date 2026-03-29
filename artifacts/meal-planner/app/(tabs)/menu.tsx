import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { DayPlan, Meal, useMealPlan } from "@/context/MealPlanContext";

const C = Colors.light;

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function MealRow({ meal, type }: { meal: Meal; type: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <TouchableOpacity
      style={styles.mealRow}
      onPress={() => {
        Haptics.selectionAsync();
        setExpanded((e) => !e);
      }}
      activeOpacity={0.8}
    >
      <View style={styles.mealRowLeft}>
        <View style={[styles.mealTypeDot, { backgroundColor: TYPE_COLORS[type] }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.mealRowType}>{type}</Text>
          <Text style={styles.mealRowName}>{meal.name}</Text>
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
      <Feather
        name={expanded ? "chevron-up" : "chevron-down"}
        size={16}
        color={C.textSecondary}
      />
    </TouchableOpacity>
  );
}

const TYPE_COLORS: Record<string, string> = {
  Breakfast: "#E8906A",
  Lunch: "#52B788",
  Dinner: "#5B8FD4",
  Snack: "#D4A017",
};

function DayCard({ day, plan, isSelected }: { day: string; plan: DayPlan; isSelected: boolean }) {
  return (
    <View style={[styles.dayCard, isSelected && styles.dayCardSelected]}>
      <View style={styles.dayCardHeader}>
        <Text style={[styles.dayCardTitle, isSelected && styles.dayCardTitleSelected]}>
          {day}
        </Text>
        {isSelected && <View style={styles.todayDot} />}
      </View>
      <MealRow meal={plan.breakfast} type="Breakfast" />
      <MealRow meal={plan.lunch} type="Lunch" />
      <MealRow meal={plan.dinner} type="Dinner" />
      <MealRow meal={plan.snack} type="Snack" />
    </View>
  );
}

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const { weeklyPlan, generateWeeklyPlan } = useMealPlan();
  const [selectedDay, setSelectedDay] = useState(0);

  const topPt = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPt }]}>
      <View style={styles.pageHeader}>
        <View>
          <Text style={styles.pageTitle}>Weekly Menu</Text>
          <Text style={styles.pageSubtitle}>7 days of nutritious African meals</Text>
        </View>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            generateWeeklyPlan();
          }}
          activeOpacity={0.8}
        >
          <Feather name="refresh-cw" size={16} color={C.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dayPills}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {DAYS.map((day, idx) => (
          <TouchableOpacity
            key={day}
            onPress={() => {
              Haptics.selectionAsync();
              setSelectedDay(idx);
            }}
            style={[
              styles.dayPill,
              selectedDay === idx && styles.dayPillSelected,
            ]}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.dayPillText,
                selectedDay === idx && styles.dayPillTextSelected,
              ]}
            >
              {day}
            </Text>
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
            day={DAYS[selectedDay]}
            plan={weeklyPlan[selectedDay]}
            isSelected={selectedDay === 0}
          />
        )}
        {weeklyPlan.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="calendar" size={40} color={C.border} />
            <Text style={styles.emptyTitle}>No meal plan yet</Text>
            <Text style={styles.emptyDesc}>Tap refresh to generate your week</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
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
  refreshBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.primaryLight + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  dayPills: {
    flexGrow: 0,
    marginBottom: 16,
  },
  dayPill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  dayPillSelected: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  dayPillText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  dayPillTextSelected: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
  },
  scroll: {
    flex: 1,
  },
  dayCard: {
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  dayCardSelected: {
    borderWidth: 1.5,
    borderColor: C.primary + "40",
  },
  dayCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  dayCardTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: C.textSecondary,
  },
  dayCardTitleSelected: {
    color: C.primary,
  },
  todayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.primary,
  },
  mealRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  mealRowLeft: {
    flex: 1,
    flexDirection: "row",
    gap: 10,
    marginRight: 8,
  },
  mealTypeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
  },
  mealRowType: {
    fontSize: 10,
    color: C.textSecondary,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  mealRowName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
  },
  mealRowDesc: {
    fontSize: 13,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
    lineHeight: 18,
  },
  mealMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 6,
  },
  tag: {
    backgroundColor: C.primary + "15",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: 10,
    color: C.primary,
    fontFamily: "Inter_500Medium",
  },
  mealNutrients: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  nutrientText: {
    fontSize: 11,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
  },
  nutrientDot: {
    color: C.border,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: C.textSecondary,
  },
  emptyDesc: {
    fontSize: 14,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
  },
});
