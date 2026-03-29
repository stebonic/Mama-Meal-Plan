import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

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
}

export interface DayPlan {
  date: string;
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

interface UserProfile {
  name: string;
  pregnancyWeek: number;
  dietaryPreferences: string[];
}

interface MealPlanContextType {
  weeklyPlan: DayPlan[];
  groceryList: GroceryItem[];
  userProfile: UserProfile;
  generateWeeklyPlan: () => void;
  toggleGroceryItem: (id: string) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  clearCheckedItems: () => void;
}

const AFRICAN_MEALS: Record<string, Meal[]> = {
  breakfast: [
    {
      id: "b1",
      name: "Akara & Pap",
      description: "Black-eyed pea fritters with smooth cornmeal porridge",
      calories: 380,
      protein: 18,
      iron: 4.2,
      folate: 85,
      type: "breakfast",
      tags: ["protein-rich", "traditional"],
    },
    {
      id: "b2",
      name: "Moin Moin & Zobo",
      description: "Steamed bean pudding with hibiscus drink",
      calories: 320,
      protein: 22,
      iron: 5.1,
      folate: 92,
      type: "breakfast",
      tags: ["protein-rich", "iron-rich"],
    },
    {
      id: "b3",
      name: "Oatmeal with Plantain",
      description: "Creamy oats with sliced ripe plantain and groundnuts",
      calories: 410,
      protein: 12,
      iron: 3.8,
      folate: 45,
      type: "breakfast",
      tags: ["fiber-rich", "energy"],
    },
    {
      id: "b4",
      name: "Ogi & Egg",
      description: "Fermented corn porridge with boiled eggs",
      calories: 290,
      protein: 16,
      iron: 2.9,
      folate: 40,
      type: "breakfast",
      tags: ["probiotic", "protein-rich"],
    },
    {
      id: "b5",
      name: "Bread & Groundnut Soup",
      description: "Whole wheat bread with light groundnut soup",
      calories: 450,
      protein: 14,
      iron: 3.2,
      folate: 38,
      type: "breakfast",
      tags: ["hearty", "traditional"],
    },
    {
      id: "b6",
      name: "Yam & Egg Sauce",
      description: "Boiled yam with fresh tomato and egg sauce",
      calories: 520,
      protein: 20,
      iron: 4.5,
      folate: 55,
      type: "breakfast",
      tags: ["high-energy", "protein-rich"],
    },
    {
      id: "b7",
      name: "Ugali & Eggs",
      description: "Maize porridge with scrambled eggs and kale",
      calories: 390,
      protein: 22,
      iron: 4.8,
      folate: 62,
      type: "breakfast",
      tags: ["East African", "iron-rich"],
    },
  ],
  lunch: [
    {
      id: "l1",
      name: "Jollof Rice & Grilled Fish",
      description: "Spiced tomato rice with tilapia and fried plantain",
      calories: 620,
      protein: 35,
      iron: 6.2,
      folate: 78,
      type: "lunch",
      tags: ["omega-3", "popular"],
    },
    {
      id: "l2",
      name: "Egusi Soup & Eba",
      description: "Melon seed soup with spinach and garri swallow",
      calories: 580,
      protein: 28,
      iron: 8.4,
      folate: 110,
      type: "lunch",
      tags: ["iron-rich", "folate-rich"],
    },
    {
      id: "l3",
      name: "Banga Soup & Starch",
      description: "Palm nut soup with periwinkle and orobo starch",
      calories: 540,
      protein: 24,
      iron: 5.8,
      folate: 65,
      type: "lunch",
      tags: ["Deltan cuisine", "traditional"],
    },
    {
      id: "l4",
      name: "Okra Soup & Fufu",
      description: "Thick okra soup with stockfish and cassava fufu",
      calories: 600,
      protein: 30,
      iron: 7.1,
      folate: 88,
      type: "lunch",
      tags: ["fiber-rich", "traditional"],
    },
    {
      id: "l5",
      name: "Vegetable Soup & Brown Rice",
      description: "Assorted vegetable soup with brown rice and beans",
      calories: 490,
      protein: 26,
      iron: 9.2,
      folate: 120,
      type: "lunch",
      tags: ["iron-rich", "folate-rich", "vegetarian"],
    },
    {
      id: "l6",
      name: "Chicken Stew & Semovita",
      description: "Rich tomato stew with whole chicken and semolina swallow",
      calories: 650,
      protein: 42,
      iron: 5.4,
      folate: 58,
      type: "lunch",
      tags: ["high-protein", "hearty"],
    },
    {
      id: "l7",
      name: "Ntong Soup & Pounded Yam",
      description: "Bitterleaf soup with goat meat and smooth pounded yam",
      calories: 610,
      protein: 38,
      iron: 6.8,
      folate: 72,
      type: "lunch",
      tags: ["Cameroonian", "traditional"],
    },
  ],
  dinner: [
    {
      id: "d1",
      name: "Beans & Plantain",
      description: "Seasoned brown beans with fried sweet plantains",
      calories: 420,
      protein: 24,
      iron: 7.8,
      folate: 145,
      type: "dinner",
      tags: ["iron-rich", "folate-rich", "vegetarian"],
    },
    {
      id: "d2",
      name: "Light Soup & Boiled Yam",
      description: "Clear broth with vegetables, catfish and boiled yam",
      calories: 380,
      protein: 28,
      iron: 4.8,
      folate: 68,
      type: "dinner",
      tags: ["light", "omega-3"],
    },
    {
      id: "d3",
      name: "Groundnut Soup & Rice",
      description: "Creamy peanut soup with chicken, served with rice",
      calories: 550,
      protein: 36,
      iron: 5.6,
      folate: 72,
      type: "dinner",
      tags: ["West African", "protein-rich"],
    },
    {
      id: "d4",
      name: "Vegetable Rice & Chicken",
      description: "Mixed vegetable fried rice with grilled chicken",
      calories: 480,
      protein: 34,
      iron: 4.2,
      folate: 95,
      type: "dinner",
      tags: ["balanced", "popular"],
    },
    {
      id: "d5",
      name: "Afang Soup & Eba",
      description: "Wild vegetable soup with waterleaf and garri",
      calories: 460,
      protein: 26,
      iron: 9.5,
      folate: 132,
      type: "dinner",
      tags: ["iron-rich", "folate-rich", "South-South"],
    },
    {
      id: "d6",
      name: "Porridge Yam & Fish",
      description: "Yam porridge with smoked fish and greens",
      calories: 440,
      protein: 30,
      iron: 5.2,
      folate: 78,
      type: "dinner",
      tags: ["comfort food", "omega-3"],
    },
    {
      id: "d7",
      name: "Efo Riro & Swallow",
      description: "Spinach stew with assorted meats and amala",
      calories: 520,
      protein: 32,
      iron: 10.2,
      folate: 148,
      type: "dinner",
      tags: ["iron-rich", "Yoruba cuisine"],
    },
  ],
  snack: [
    {
      id: "s1",
      name: "Garden Egg & Groundnut",
      description: "Fresh garden eggs with roasted peanuts",
      calories: 180,
      protein: 8,
      iron: 1.2,
      folate: 22,
      type: "snack",
      tags: ["light", "traditional"],
    },
    {
      id: "s2",
      name: "Roasted Plantain",
      description: "Boli with groundnut paste",
      calories: 210,
      protein: 4,
      iron: 0.8,
      folate: 18,
      type: "snack",
      tags: ["energy", "popular"],
    },
    {
      id: "s3",
      name: "Fruit Salad",
      description: "Papaya, mango and pineapple mix",
      calories: 150,
      protein: 2,
      iron: 1.0,
      folate: 35,
      type: "snack",
      tags: ["vitamin-c", "refreshing"],
    },
    {
      id: "s4",
      name: "Zobo & Chin-Chin",
      description: "Hibiscus drink with small-chops",
      calories: 240,
      protein: 4,
      iron: 2.8,
      folate: 15,
      type: "snack",
      tags: ["iron-rich", "treat"],
    },
    {
      id: "s5",
      name: "Tiger Nuts & Dates",
      description: "Atadwe with Medjool dates and coconut",
      calories: 200,
      protein: 5,
      iron: 1.5,
      folate: 20,
      type: "snack",
      tags: ["West African", "natural sugars"],
    },
    {
      id: "s6",
      name: "Boiled Groundnuts",
      description: "Warm salted boiled peanuts",
      calories: 160,
      protein: 9,
      iron: 1.3,
      folate: 28,
      type: "snack",
      tags: ["protein-rich", "street food"],
    },
    {
      id: "s7",
      name: "Avocado & Tomato",
      description: "Sliced avocado with fresh tomato and onion",
      calories: 175,
      protein: 3,
      iron: 0.9,
      folate: 42,
      type: "snack",
      tags: ["folate-rich", "healthy fats"],
    },
  ],
};

const GROCERY_CATEGORIES: Record<string, string[]> = {
  Proteins: [
    "tilapia",
    "fish",
    "chicken",
    "beef",
    "goat meat",
    "stockfish",
    "eggs",
    "periwinkle",
    "catfish",
    "smoked fish",
  ],
  "Grains & Starchy Foods": [
    "rice",
    "garri",
    "semovita",
    "fufu",
    "yam",
    "cassava",
    "oats",
    "starch",
    "amala",
    "bread",
    "ugali",
  ],
  "Vegetables & Leaves": [
    "spinach",
    "kale",
    "waterleaf",
    "bitterleaf",
    "afang",
    "tomato",
    "onion",
    "pepper",
    "garden egg",
  ],
  "Legumes & Nuts": [
    "black-eyed peas",
    "brown beans",
    "egusi",
    "groundnuts",
    "tiger nuts",
  ],
  "Fruits & Others": [
    "plantain",
    "mango",
    "papaya",
    "pineapple",
    "avocado",
    "dates",
    "coconut",
  ],
  Condiments: [
    "palm oil",
    "crayfish",
    "stock cubes",
    "salt",
    "pepper",
    "hibiscus",
    "seasoning",
  ],
};

function getMealIngredients(meal: Meal): string[] {
  const ingredientMap: Record<string, string[]> = {
    b1: ["black-eyed peas (2 cups)", "onion (1 large)", "pepper", "palm oil (3 tbsp)", "cornmeal (1 cup)", "sugar"],
    b2: ["black-eyed peas (3 cups)", "eggs (4)", "fish (200g)", "crayfish", "pepper", "palm oil"],
    b3: ["oats (2 cups)", "plantain (2 ripe)", "groundnuts (½ cup)", "milk", "sugar"],
    b4: ["cornmeal (2 cups)", "eggs (4)", "onion", "tomato (2)", "pepper", "oil"],
    b5: ["whole wheat bread (6 slices)", "groundnuts (1 cup)", "tomato (3)", "onion", "pepper", "palm oil"],
    b6: ["yam (500g)", "eggs (4)", "tomato (3)", "onion (1)", "pepper", "oil"],
    b7: ["maize flour (2 cups)", "eggs (4)", "kale (2 bunches)", "onion", "oil"],
    l1: ["rice (3 cups)", "tomato (5)", "tilapia (2 pieces)", "plantain (2)", "onion", "pepper", "palm oil", "seasoning"],
    l2: ["egusi (1 cup)", "spinach (2 bunches)", "stockfish", "palm oil", "garri (500g)", "crayfish", "seasoning"],
    l3: ["palm fruit (500g)", "periwinkle (300g)", "starch (500g)", "crayfish", "pepper", "seasoning"],
    l4: ["okra (500g)", "stockfish", "catfish (300g)", "cassava flour", "crayfish", "palm oil", "seasoning"],
    l5: ["mixed vegetables (500g)", "brown rice (2 cups)", "brown beans (1 cup)", "onion", "seasoning"],
    l6: ["chicken (1 whole)", "tomato (4)", "onion (2)", "semolina (500g)", "pepper", "oil", "seasoning"],
    l7: ["bitterleaf (2 bunches)", "goat meat (500g)", "palm oil", "crayfish", "yam flour (500g)", "seasoning"],
    d1: ["brown beans (2 cups)", "plantain (3)", "palm oil", "onion", "crayfish", "seasoning"],
    d2: ["yam (400g)", "catfish (300g)", "tomato (2)", "onion", "pepper", "seasoning"],
    d3: ["groundnuts (1 cup)", "chicken (500g)", "rice (2 cups)", "tomato", "onion", "palm oil", "seasoning"],
    d4: ["rice (3 cups)", "mixed vegetables (400g)", "chicken (400g)", "eggs (2)", "soy sauce", "seasoning"],
    d5: ["afang leaves (200g)", "waterleaf (2 bunches)", "stockfish", "garri (500g)", "crayfish", "palm oil"],
    d6: ["yam (500g)", "smoked fish (200g)", "palm oil", "greens (1 bunch)", "crayfish", "seasoning"],
    d7: ["spinach (3 bunches)", "assorted meats (500g)", "yam flour (500g)", "palm oil", "crayfish", "seasoning"],
    s1: ["garden eggs (6)", "groundnuts (½ cup)"],
    s2: ["plantain (2)", "groundnut paste (4 tbsp)"],
    s3: ["papaya (½)", "mango (1)", "pineapple (¼)"],
    s4: ["hibiscus leaves (handful)", "sugar", "ginger", "flour (1 cup)", "oil"],
    s5: ["tiger nuts (1 cup)", "dates (6)", "coconut (¼)"],
    s6: ["groundnuts (2 cups)", "salt"],
    s7: ["avocado (1)", "tomato (2)", "onion (½)", "salt", "lime juice"],
  };
  return ingredientMap[meal.id] || [];
}

function generateGroceryFromPlan(plan: DayPlan[]): GroceryItem[] {
  const ingredientSet = new Map<string, string>();

  plan.forEach((day) => {
    const meals = [day.breakfast, day.lunch, day.dinner, day.snack];
    meals.forEach((meal) => {
      getMealIngredients(meal).forEach((ingredient) => {
        const name = ingredient.replace(/\(.*\)/g, "").trim();
        if (!ingredientSet.has(name)) {
          ingredientSet.set(name, ingredient);
        }
      });
    });
  });

  return Array.from(ingredientSet.entries()).map(([name, full], idx) => {
    let category = "Others";
    for (const [cat, items] of Object.entries(GROCERY_CATEGORIES)) {
      if (items.some((item) => name.toLowerCase().includes(item.toLowerCase()))) {
        category = cat;
        break;
      }
    }
    return {
      id: `g${idx}`,
      name: full,
      category,
      quantity: "",
      checked: false,
    };
  });
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildWeeklyPlan(): DayPlan[] {
  const breakfasts = shuffle(AFRICAN_MEALS.breakfast);
  const lunches = shuffle(AFRICAN_MEALS.lunch);
  const dinners = shuffle(AFRICAN_MEALS.dinner);
  const snacks = shuffle(AFRICAN_MEALS.snack);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return days.map((_, i) => ({
    date: days[i],
    breakfast: breakfasts[i % breakfasts.length],
    lunch: lunches[i % lunches.length],
    dinner: dinners[i % dinners.length],
    snack: snacks[i % snacks.length],
  }));
}

const MealPlanContext = createContext<MealPlanContextType | undefined>(undefined);

const STORAGE_KEYS = {
  WEEKLY_PLAN: "mama_plate_weekly_plan",
  GROCERY_LIST: "mama_plate_grocery_list",
  PROFILE: "mama_plate_profile",
};

export function MealPlanProvider({ children }: { children: React.ReactNode }) {
  const [weeklyPlan, setWeeklyPlan] = useState<DayPlan[]>([]);
  const [groceryList, setGroceryList] = useState<GroceryItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "Mama",
    pregnancyWeek: 20,
    dietaryPreferences: [],
  });

  useEffect(() => {
    (async () => {
      try {
        const [planData, groceryData, profileData] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.WEEKLY_PLAN),
          AsyncStorage.getItem(STORAGE_KEYS.GROCERY_LIST),
          AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
        ]);
        if (planData) setWeeklyPlan(JSON.parse(planData));
        else generateWeeklyPlanInternal();
        if (groceryData) setGroceryList(JSON.parse(groceryData));
        if (profileData) setUserProfile(JSON.parse(profileData));
      } catch (e) {
        generateWeeklyPlanInternal();
      }
    })();
  }, []);

  function generateWeeklyPlanInternal() {
    const plan = buildWeeklyPlan();
    const grocery = generateGroceryFromPlan(plan);
    setWeeklyPlan(plan);
    setGroceryList(grocery);
    AsyncStorage.setItem(STORAGE_KEYS.WEEKLY_PLAN, JSON.stringify(plan));
    AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(grocery));
  }

  const generateWeeklyPlan = useCallback(() => {
    generateWeeklyPlanInternal();
  }, []);

  const toggleGroceryItem = useCallback((id: string) => {
    setGroceryList((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      );
      AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearCheckedItems = useCallback(() => {
    setGroceryList((prev) => {
      const updated = prev.map((item) => ({ ...item, checked: false }));
      AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateProfile = useCallback((profile: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const updated = { ...prev, ...profile };
      AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <MealPlanContext.Provider
      value={{
        weeklyPlan,
        groceryList,
        userProfile,
        generateWeeklyPlan,
        toggleGroceryItem,
        updateProfile,
        clearCheckedItems,
      }}
    >
      {children}
    </MealPlanContext.Provider>
  );
}

export function useMealPlan() {
  const ctx = useContext(MealPlanContext);
  if (!ctx) throw new Error("useMealPlan must be used within MealPlanProvider");
  return ctx;
}
