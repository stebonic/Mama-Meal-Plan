import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { TRIMESTER_MENUS } from "@/constants/pregnancyData";
import { PregnancyStats, computePregnancyStats } from "@/constants/babyDevelopment";

export interface Meal {
  id: string;
  name: string;
  description: string;
  calories: number;
  protein: number;
  iron: number;
  folate: number;
  type: "breakfast" | "lunch" | "dinner" | "snack";
  tags: string[];
  trimesterSource?: boolean;
}

export interface DayPlan {
  date: string;
  dayLabel: string;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snack: Meal;
}

export interface GroceryItem {
  id: string;
  name: string;
  category: string;
  quantity: string;
  checked: boolean;
}

export type Trimester = 1 | 2 | 3;

export interface UserProfile {
  name: string;
  pregnancyWeek: number;
  lmpDate: string;
  isFirstPregnancy: boolean;
  age: string;
  onboardingComplete: boolean;
}

export interface OnboardingData {
  name: string;
  lmpDate: string;
  isFirstPregnancy: boolean;
  age: string;
}

interface MealPlanContextType {
  weeklyPlan: DayPlan[];
  groceryList: GroceryItem[];
  userProfile: UserProfile;
  currentTrimester: Trimester;
  waterGlasses: number;
  waterGoalGlasses: number;
  computedStats: PregnancyStats | null;
  profileLoaded: boolean;
  generateWeeklyPlan: (trimester?: Trimester) => void;
  toggleGroceryItem: (id: string) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  clearCheckedItems: () => void;
  setTrimester: (t: Trimester) => void;
  logWaterGlass: () => void;
  removeWaterGlass: () => void;
  resetWaterForDay: () => void;
  completeOnboarding: (data: OnboardingData) => Promise<void>;
}

// ─── Meal data pools ─────────────────────────────────────────────────────────

const BREAKFAST_POOL: Meal[] = [
  { id: "b1", name: "Akara & Pap", description: "Black-eyed pea fritters with smooth cornmeal porridge", calories: 380, protein: 18, iron: 4.2, folate: 85, type: "breakfast", tags: ["protein-rich", "traditional"] },
  { id: "b2", name: "Moin Moin & Zobo", description: "Steamed bean pudding with hibiscus drink", calories: 320, protein: 22, iron: 5.1, folate: 92, type: "breakfast", tags: ["protein-rich", "iron-rich"] },
  { id: "b3", name: "Oatmeal with Plantain", description: "Creamy oats with sliced ripe plantain and groundnuts", calories: 410, protein: 12, iron: 3.8, folate: 45, type: "breakfast", tags: ["fiber-rich", "energy"] },
  { id: "b4", name: "Ogi & Egg", description: "Fermented corn porridge with boiled eggs", calories: 290, protein: 16, iron: 2.9, folate: 40, type: "breakfast", tags: ["probiotic", "protein-rich"] },
  { id: "b5", name: "Yam & Egg Sauce", description: "Boiled yam with fresh tomato and egg sauce", calories: 520, protein: 20, iron: 4.5, folate: 55, type: "breakfast", tags: ["high-energy", "protein-rich"] },
  { id: "b6", name: "Ugali & Eggs", description: "Maize porridge with scrambled eggs and kale", calories: 390, protein: 22, iron: 4.8, folate: 62, type: "breakfast", tags: ["East African", "iron-rich"] },
  { id: "b7", name: "Tom Brown Porridge", description: "Roasted grain porridge with milk and honey", calories: 360, protein: 14, iron: 3.5, folate: 50, type: "breakfast", tags: ["fiber-rich", "West African"] },
];

const DINNER_POOL: Meal[] = [
  { id: "d1", name: "Beans & Plantain", description: "Seasoned brown beans with fried sweet plantains", calories: 420, protein: 24, iron: 7.8, folate: 145, type: "dinner", tags: ["iron-rich", "folate-rich"] },
  { id: "d2", name: "Light Soup & Boiled Yam", description: "Clear broth with vegetables, catfish and boiled yam", calories: 380, protein: 28, iron: 4.8, folate: 68, type: "dinner", tags: ["light", "omega-3"] },
  { id: "d3", name: "Vegetable Rice & Chicken", description: "Mixed vegetable fried rice with grilled chicken", calories: 480, protein: 34, iron: 4.2, folate: 95, type: "dinner", tags: ["balanced", "popular"] },
  { id: "d4", name: "Afang Soup & Eba", description: "Wild vegetable soup with waterleaf and garri", calories: 460, protein: 26, iron: 9.5, folate: 132, type: "dinner", tags: ["iron-rich", "folate-rich"] },
  { id: "d5", name: "Porridge Yam & Fish", description: "Yam porridge with smoked fish and greens", calories: 440, protein: 30, iron: 5.2, folate: 78, type: "dinner", tags: ["comfort food", "omega-3"] },
  { id: "d6", name: "Efo Riro & Swallow", description: "Spinach stew with assorted meats and amala", calories: 520, protein: 32, iron: 10.2, folate: 148, type: "dinner", tags: ["iron-rich"] },
  { id: "d7", name: "Okra Soup & Fufu", description: "Thick okra soup with stockfish and cassava fufu", calories: 600, protein: 30, iron: 7.1, folate: 88, type: "dinner", tags: ["fiber-rich", "traditional"] },
];

const SNACK_POOL: Meal[] = [
  { id: "s1", name: "Garden Egg & Groundnut", description: "Fresh garden eggs with roasted peanuts", calories: 180, protein: 8, iron: 1.2, folate: 22, type: "snack", tags: ["light", "traditional"] },
  { id: "s2", name: "Tiger Nuts & Dates", description: "Atadwe with Medjool dates and coconut", calories: 200, protein: 5, iron: 1.5, folate: 20, type: "snack", tags: ["West African", "natural sugars"] },
  { id: "s3", name: "Fruit Salad", description: "Papaya, mango and pineapple mix (home-prepared)", calories: 150, protein: 2, iron: 1.0, folate: 35, type: "snack", tags: ["vitamin-c", "refreshing"] },
  { id: "s4", name: "Roasted Plantain", description: "Boli with groundnut paste", calories: 210, protein: 4, iron: 0.8, folate: 18, type: "snack", tags: ["energy", "popular"] },
  { id: "s5", name: "Boiled Groundnuts", description: "Warm salted boiled peanuts", calories: 160, protein: 9, iron: 1.3, folate: 28, type: "snack", tags: ["protein-rich"] },
  { id: "s6", name: "Fresh Coconut Meat", description: "Fresh coconut chunks with coconut water", calories: 175, protein: 2, iron: 1.1, folate: 15, type: "snack", tags: ["electrolytes", "hydrating"] },
  { id: "s7", name: "Avocado & Tomato", description: "Sliced avocado with fresh tomato and onion", calories: 175, protein: 3, iron: 0.9, folate: 42, type: "snack", tags: ["folate-rich", "healthy fats"] },
];

const GROCERY_CATEGORIES: Record<string, string[]> = {
  Proteins: ["tilapia", "fish", "chicken", "beef", "goat meat", "stockfish", "eggs", "catfish", "smoked fish"],
  "Grains & Starchy Foods": ["rice", "garri", "semovita", "fufu", "yam", "cassava", "oats", "amala", "bread", "gari", "plantain"],
  "Vegetables & Leaves": ["spinach", "kale", "waterleaf", "bitterleaf", "afang", "tomato", "onion", "pepper", "garden egg", "kontomire", "cabbage", "okro"],
  "Legumes & Nuts": ["black-eyed peas", "brown beans", "egusi", "groundnuts", "tiger nuts", "koose", "tubaani"],
  "Fruits & Others": ["mango", "papaya", "pineapple", "avocado", "dates", "coconut", "watermelon", "banana"],
  Condiments: ["palm oil", "crayfish", "stock cubes", "salt", "pepper", "seasoning", "dawadawa", "ginger"],
};

function inferCategory(name: string): string {
  const lower = name.toLowerCase();
  for (const [cat, items] of Object.entries(GROCERY_CATEGORIES)) {
    if (items.some((item) => lower.includes(item))) return cat;
  }
  return "Others";
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function buildTrimesterMealFromName(name: string, idx: number): Meal {
  return {
    id: `tm_${idx}`,
    name: name.split("(")[0].trim(),
    description: name.includes("(") ? name.slice(name.indexOf("(") + 1).replace(")", "").trim() : name,
    calories: 480 + (idx % 5) * 30,
    protein: 24 + (idx % 4) * 3,
    iron: 5.5 + (idx % 6) * 0.8,
    folate: 80 + (idx % 7) * 15,
    type: "lunch",
    tags: ["trimester-approved"],
    trimesterSource: true,
  };
}

function build14DayPlan(trimester: Trimester): DayPlan[] {
  const tKey = String(trimester) as "1" | "2" | "3";
  const trimesterMeals = TRIMESTER_MENUS[tKey];
  const breakfasts = shuffle(BREAKFAST_POOL);
  const dinners = shuffle(DINNER_POOL);
  const snacks = shuffle(SNACK_POOL);

  return Array.from({ length: 14 }, (_, i) => ({
    date: DAY_LABELS[i],
    dayLabel: `Day ${i + 1}`,
    breakfast: breakfasts[i % breakfasts.length],
    lunch: buildTrimesterMealFromName(trimesterMeals[i], i),
    dinner: dinners[i % dinners.length],
    snack: snacks[i % snacks.length],
  }));
}

function generateGroceryFromPlan(plan: DayPlan[]): GroceryItem[] {
  const seen = new Set<string>();
  const items: GroceryItem[] = [];
  const keywords = [
    "rice", "yam", "plantain", "fish", "chicken", "eggs", "beans",
    "groundnuts", "tiger nuts", "spinach", "tomato", "onion", "palm oil",
    "garri", "fufu", "oats", "milk", "coconut", "dates", "avocado",
    "mango", "papaya", "ginger", "crayfish", "pepper", "dawadawa",
    "kontomire", "okro", "cabbage", "cocoyam", "cassava",
  ];
  const allText = plan.flatMap((d) => [
    d.breakfast.name, d.lunch.name, d.dinner.name, d.snack.name,
    d.breakfast.description, d.lunch.description,
  ]).join(" ").toLowerCase();

  keywords.forEach((kw, idx) => {
    if (allText.includes(kw) && !seen.has(kw)) {
      seen.add(kw);
      items.push({
        id: `g${idx}`,
        name: kw.charAt(0).toUpperCase() + kw.slice(1),
        category: inferCategory(kw),
        quantity: "",
        checked: false,
      });
    }
  });
  return items;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const MealPlanContext = createContext<MealPlanContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PLAN: "mamaplate_14day_plan_v3",
  GROCERY: "mamaplate_grocery_v3",
  PROFILE: "mamaplate_profile_v3",
  TRIMESTER: "mamaplate_trimester",
  WATER: "mamaplate_water_today",
  WATER_DATE: "mamaplate_water_date",
};

const GLASS_SIZE_ML = 250;
const GOAL_ML = 2500;
const GOAL_GLASSES = Math.ceil(GOAL_ML / GLASS_SIZE_ML);

function todayDateKey() {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_PROFILE: UserProfile = {
  name: "Mama",
  pregnancyWeek: 20,
  lmpDate: "",
  isFirstPregnancy: true,
  age: "",
  onboardingComplete: false,
};

export function MealPlanProvider({ children }: { children: React.ReactNode }) {
  const [weeklyPlan, setWeeklyPlan] = useState<DayPlan[]>([]);
  const [groceryList, setGroceryList] = useState<GroceryItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [currentTrimester, setCurrentTrimesterState] = useState<Trimester>(2);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [computedStats, setComputedStats] = useState<PregnancyStats | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);

  function updateStats(lmpDate: string) {
    if (!lmpDate) { setComputedStats(null); return; }
    try {
      const stats = computePregnancyStats(lmpDate);
      setComputedStats(stats);
      return stats;
    } catch {
      setComputedStats(null);
      return null;
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const [planData, groceryData, profileData, trimData, waterData, waterDate] =
          await Promise.all([
            AsyncStorage.getItem(STORAGE_KEYS.PLAN),
            AsyncStorage.getItem(STORAGE_KEYS.GROCERY),
            AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
            AsyncStorage.getItem(STORAGE_KEYS.TRIMESTER),
            AsyncStorage.getItem(STORAGE_KEYS.WATER),
            AsyncStorage.getItem(STORAGE_KEYS.WATER_DATE),
          ]);

        let profile = DEFAULT_PROFILE;
        if (profileData) profile = { ...DEFAULT_PROFILE, ...JSON.parse(profileData) };
        setUserProfile(profile);

        let trim: Trimester = 2;
        if (profile.lmpDate) {
          const stats = updateStats(profile.lmpDate);
          if (stats) trim = stats.trimester;
        } else if (trimData) {
          trim = Number(trimData) as Trimester;
        }
        setCurrentTrimesterState(trim);

        if (planData) {
          setWeeklyPlan(JSON.parse(planData));
        } else {
          generatePlan(trim);
        }
        if (groceryData) setGroceryList(JSON.parse(groceryData));

        const today = todayDateKey();
        if (waterDate === today && waterData) {
          setWaterGlasses(Number(waterData));
        } else {
          setWaterGlasses(0);
          AsyncStorage.setItem(STORAGE_KEYS.WATER_DATE, today);
          AsyncStorage.setItem(STORAGE_KEYS.WATER, "0");
        }
      } catch {
        generatePlan(2);
      } finally {
        setProfileLoaded(true);
      }
    })();
  }, []);

  function generatePlan(trimester: Trimester) {
    const plan = build14DayPlan(trimester);
    const grocery = generateGroceryFromPlan(plan);
    setWeeklyPlan(plan);
    setGroceryList(grocery);
    AsyncStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(plan));
    AsyncStorage.setItem(STORAGE_KEYS.GROCERY, JSON.stringify(grocery));
  }

  const generateWeeklyPlan = useCallback((trimester?: Trimester) => {
    generatePlan(trimester ?? currentTrimester);
  }, [currentTrimester]);

  const setTrimester = useCallback((t: Trimester) => {
    setCurrentTrimesterState(t);
    AsyncStorage.setItem(STORAGE_KEYS.TRIMESTER, String(t));
    generatePlan(t);
  }, []);

  const completeOnboarding = useCallback(async (data: OnboardingData) => {
    const stats = computePregnancyStats(data.lmpDate);
    setComputedStats(stats);
    const profile: UserProfile = {
      name: data.name,
      pregnancyWeek: stats.gestationalWeeks,
      lmpDate: data.lmpDate,
      isFirstPregnancy: data.isFirstPregnancy,
      age: data.age,
      onboardingComplete: true,
    };
    setUserProfile(profile);
    setCurrentTrimesterState(stats.trimester);
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    generatePlan(stats.trimester);
  }, []);

  const toggleGroceryItem = useCallback((id: string) => {
    setGroceryList((prev) => {
      const updated = prev.map((item) => item.id === id ? { ...item, checked: !item.checked } : item);
      AsyncStorage.setItem(STORAGE_KEYS.GROCERY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearCheckedItems = useCallback(() => {
    setGroceryList((prev) => {
      const updated = prev.map((item) => ({ ...item, checked: false }));
      AsyncStorage.setItem(STORAGE_KEYS.GROCERY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateProfile = useCallback((profile: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const updated = { ...prev, ...profile };
      if (profile.lmpDate) updateStats(profile.lmpDate);
      AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const logWaterGlass = useCallback(() => {
    setWaterGlasses((prev) => {
      const next = Math.min(prev + 1, GOAL_GLASSES + 2);
      AsyncStorage.setItem(STORAGE_KEYS.WATER, String(next));
      AsyncStorage.setItem(STORAGE_KEYS.WATER_DATE, todayDateKey());
      return next;
    });
  }, []);

  const removeWaterGlass = useCallback(() => {
    setWaterGlasses((prev) => {
      const next = Math.max(prev - 1, 0);
      AsyncStorage.setItem(STORAGE_KEYS.WATER, String(next));
      return next;
    });
  }, []);

  const resetWaterForDay = useCallback(() => {
    setWaterGlasses(0);
    AsyncStorage.setItem(STORAGE_KEYS.WATER, "0");
    AsyncStorage.setItem(STORAGE_KEYS.WATER_DATE, todayDateKey());
  }, []);

  return (
    <MealPlanContext.Provider value={{
      weeklyPlan, groceryList, userProfile, currentTrimester,
      waterGlasses, waterGoalGlasses: GOAL_GLASSES,
      computedStats, profileLoaded,
      generateWeeklyPlan, toggleGroceryItem, updateProfile, clearCheckedItems,
      setTrimester, logWaterGlass, removeWaterGlass, resetWaterForDay,
      completeOnboarding,
    }}>
      {children}
    </MealPlanContext.Provider>
  );
}

export function useMealPlan() {
  const ctx = useContext(MealPlanContext);
  if (!ctx) throw new Error("useMealPlan must be used within MealPlanProvider");
  return ctx;
}
