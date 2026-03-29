import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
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

const CATEGORY_ICONS: Record<string, string> = {
  "Proteins": "🥩",
  "Grains & Starchy Foods": "🌾",
  "Vegetables & Leaves": "🥬",
  "Legumes & Nuts": "🫘",
  "Fruits & Others": "🍍",
  "Condiments": "🫙",
  "Others": "📦",
};

export default function GroceryScreen() {
  const insets = useSafeAreaInsets();
  const { groceryList, toggleGroceryItem, clearCheckedItems, generateWeeklyPlan } = useMealPlan();
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");

  const grouped = useMemo(() => {
    const filtered = groceryList.filter((item) => {
      if (filter === "pending") return !item.checked;
      if (filter === "done") return item.checked;
      return true;
    });
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((item) => {
      const cat = item.category;
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    return groups;
  }, [groceryList, filter]);

  const totalItems = groceryList.length;
  const checkedItems = groceryList.filter((i) => i.checked).length;
  const progress = totalItems > 0 ? checkedItems / totalItems : 0;

  const topPt = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPt }]}>
      <View style={styles.pageHeader}>
        <View>
          <Text style={styles.pageTitle}>Grocery List</Text>
          <Text style={styles.pageSubtitle}>
            {checkedItems}/{totalItems} items checked
          </Text>
        </View>
        <TouchableOpacity
          style={styles.clearBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            clearCheckedItems();
          }}
          activeOpacity={0.8}
        >
          <Feather name="refresh-ccw" size={15} color={C.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.progressRow}>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.progressLabel}>{Math.round(progress * 100)}%</Text>
      </View>

      <View style={styles.filters}>
        {(["all", "pending", "done"] as const).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => {
              Haptics.selectionAsync();
              setFilter(f);
            }}
            style={[styles.filterPill, filter === f && styles.filterPillActive]}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 134 : 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {Object.keys(grouped).length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="shopping-cart" size={40} color={C.border} />
            <Text style={styles.emptyTitle}>
              {filter === "done" ? "Nothing checked yet" : "All done! 🎉"}
            </Text>
            <Text style={styles.emptyDesc}>
              {filter === "done"
                ? "Tap items to mark them as bought"
                : "Generate a new meal plan to refresh your list"}
            </Text>
            {filter === "pending" && (
              <TouchableOpacity
                style={styles.regenBtn}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  generateWeeklyPlan();
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.regenBtnText}>Generate New Plan</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {Object.entries(grouped).map(([category, items]) => (
          <View key={category} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryEmoji}>
                {CATEGORY_ICONS[category] || "📦"}
              </Text>
              <Text style={styles.categoryTitle}>{category}</Text>
              <View style={styles.categoryCount}>
                <Text style={styles.categoryCountText}>{items.length}</Text>
              </View>
            </View>

            {items.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.groceryItem, item.checked && styles.groceryItemChecked]}
                onPress={() => {
                  Haptics.selectionAsync();
                  toggleGroceryItem(item.id);
                }}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.checkbox,
                    item.checked && styles.checkboxChecked,
                  ]}
                >
                  {item.checked && (
                    <Feather name="check" size={12} color="#fff" />
                  )}
                </View>
                <Text
                  style={[
                    styles.groceryName,
                    item.checked && styles.groceryNameDone,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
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
    paddingBottom: 8,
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
  clearBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 12,
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: C.border,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: C.secondary,
    borderRadius: 3,
  },
  progressLabel: {
    fontSize: 12,
    color: C.secondary,
    fontFamily: "Inter_600SemiBold",
    width: 32,
  },
  filters: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  filterPillActive: {
    backgroundColor: C.secondary,
    borderColor: C.secondary,
  },
  filterText: {
    fontSize: 13,
    color: C.textSecondary,
    fontFamily: "Inter_500Medium",
  },
  filterTextActive: {
    color: "#fff",
  },
  scroll: {
    flex: 1,
  },
  categorySection: {
    marginBottom: 20,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.textSecondary,
    flex: 1,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  categoryCount: {
    backgroundColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  categoryCountText: {
    fontSize: 11,
    color: C.textSecondary,
    fontFamily: "Inter_600SemiBold",
  },
  groceryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.surface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 6,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  groceryItemChecked: {
    opacity: 0.55,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: C.secondary,
    borderColor: C.secondary,
  },
  groceryName: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.text,
    flex: 1,
  },
  groceryNameDone: {
    textDecorationLine: "line-through",
    color: C.textSecondary,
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
    marginTop: 8,
  },
  emptyDesc: {
    fontSize: 14,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 30,
  },
  regenBtn: {
    marginTop: 12,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  regenBtnText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
