export const PREGNANCY_TIPS = {
  healthy: [
    "Hydration is key: Drink plenty of water or fresh coconut water daily to maintain amniotic fluid levels.",
    "Wash greens thoroughly: Always wash vegetables (like cabbage and lettuce) with salt or a little vinegar before eating to remove parasites.",
    "Take your supplements: Always remember your daily folic acid and iron tablets given at the clinic.",
    "Well-done meat: Ensure all meat, poultry, and fish are cooked completely through to the bone.",
  ],
  dangerous: [
    "Avoid Ayilo/Shile (Calabash Chalk): It contains dangerous heavy metals like lead which cause severe harm to the baby's brain.",
    "Avoid raw or undercooked eggs: Ensure the yolk is hard-boiled to prevent Salmonella poisoning.",
    "Zero Alcohol & Low Caffeine: Avoid Akpeteshie, palm wine, and heavily caffeinated energy drinks entirely. No amount of alcohol is safe.",
    "Beware of street salads: Avoid pre-cut fruits or raw salads from street hawkers to prevent Cholera or Typhoid.",
  ],
};

export const FOOD_SAFETY_CHECKER = {
  dangerous_keywords: {
    ayilo: "DANGER: Calabash chalk (Ayilo/Shile) contains heavy metals. Do not eat this.",
    shile: "DANGER: Calabash chalk (Ayilo/Shile) contains heavy metals. Do not eat this.",
    alcohol: "DANGER: No amount of alcohol is safe during pregnancy. It causes severe developmental issues.",
    akpeteshie: "DANGER: Strong local alcohol is strictly forbidden.",
    "palm wine": "DANGER: Even naturally fermented alcohol must be avoided.",
    "raw egg": "DANGER: Raw or runny eggs carry a high risk of Salmonella.",
    "energy drink": "DANGER: Energy drinks contain dangerous levels of caffeine and artificial chemicals.",
    sushi: "DANGER: Raw fish carries a high risk of parasites and listeria.",
    soda: "WARNING: Highly processed sodas spike blood sugar and provide zero nutrition to the baby.",
    "ice water": "WARNING: Ice water can shock the digestive system and cause cramping. Drink room temperature water only.",
  } as Record<string, string>,
  caution_keywords: {
    liver: "CAUTION: Liver is high in Vitamin A. Too much can harm the baby. Eat only in very small amounts.",
    coffee: "CAUTION: Limit coffee to one small cup a day to prevent restricting the baby's growth.",
    tea: "CAUTION: Limit strong black teas, as they prevent your body from absorbing iron.",
    shito: "CAUTION: Spicy black pepper (Shito) is safe, but eat in moderation to prevent severe acid reflux.",
    "street food": "CAUTION: Ensure any street food you buy is served piping hot to avoid bacterial infections.",
  } as Record<string, string>,
};

export const HYDRATION_GUIDELINES = {
  daily_goal_ml: 2500,
  glass_size_ml: 250,
  reminder_interval_minutes: 90,
  strict_temperature_rule:
    "ROOM TEMPERATURE ONLY. Do not drink chilled or iced water. Cold water constricts blood vessels, slows down digestion, and can trigger stomach cramps during pregnancy. Protect your gut by drinking water exactly as nature intended.",
  organic_flavor_tips:
    "Do not use artificial flavor drops. If plain water is difficult, squeeze fresh lemon or add cucumber slices.",
};

export const ARTIFICIAL_WARNINGS = {
  strict_avoid: [
    "Diet sodas (contains Aspartame/artificial chemicals)",
    "Boxed fruit juices with added sugar and preservatives",
    "Bouillon cubes with high MSG (use natural dawadawa, ginger, or local spices instead)",
    "Processed meats (sausages/hot dogs)",
  ],
  organic_alternatives: [
    "Freshly squeezed orange or pineapple juice (no added sugar)",
    "Fresh coconut water (excellent for electrolytes)",
    "Tiger nut milk (Atadwe) made fresh at home",
  ],
};

export const SNACK_ANALYZER_RULES = {
  daily_limits: { high_sugar_items: 0, high_sodium_items: 1 },
  high_sugar_keywords: [
    "ice cream", "cake", "chocolate", "bofrot", "doughnut",
    "candy", "sweet", "malt", "biscuit",
  ],
  high_sodium_keywords: ["plantain chips", "fried yam", "salted peanuts", "crackers"],
  healthy_snack_recommendations: [
    "A bowl of fresh watermelon or pawpaw",
    "Roasted groundnuts (unsalted)",
    "A ripe banana",
    "Fresh coconut meat",
    "Tiger nuts",
  ],
  strict_rejection_message:
    "This snack offers no nutritional value for your growing baby and will spike your blood sugar. Please swap this for fresh fruit or nuts.",
};

export const TRIMESTER_MENUS: Record<"1" | "2" | "3", string[]> = {
  "1": [
    "Eto (Mashed Yam/Plantain) with boiled egg and peanuts",
    "Hausa Koko with Koose (Ginger settles nausea, beans for protein)",
    "Light Goat Soup with White Rice (Hydrating and easy to digest)",
    "Tom Brown Porridge with Milk",
    "Boiled Yam with Garden Egg Stew",
    "Mpotompoto (Yam Pottage) cooked soft with dry fish",
    "Rice Water Porridge with a touch of milk",
    "Oblayo (Hominy Corn) with milk",
    "Light Fish Soup with Yam",
    "Oats Porridge with mild milk",
    "Boiled Plantain with mild Kontomire",
    "Plain White Rice with Fresh Tomato Stew",
    "Hausa Koko with Bread",
    "Eto with roasted peanuts",
  ],
  "2": [
    "Kontomire Stew with Boiled Yam (Massive Iron Boost)",
    "Waakye with Boiled Egg and Fish (Complete Protein & Iron)",
    "Banku with Okro Soup and Fish (Calcium & easy digestion)",
    "Tuo Zaafi (TZ) with Ayoyo Soup (Rich in Vitamins)",
    "Groundnut Soup with Omo Tuo (Healthy fats)",
    "Kenkey with Grilled Fish (High Omega-3s for brain development)",
    "Abom (Mashed Kontomire) with Unripe Plantain",
    "Tubaani (Steamed Bean Pudding - High Folate)",
    "Fortified Gari Soakings (with milk and roasted nuts)",
    "Jollof Rice with Grilled Chicken and Side Salad",
    "Boiled Yam with Egg Stew",
    "Beans Stew with Plantain",
    "Banku with Light Soup",
    "Waakye with Chicken",
  ],
  "3": [
    "Fufu with Light Soup (Easy to swallow, highly hydrating)",
    "Red Red (Beans) with Gari (Maximum fiber to prevent constipation)",
    "Oats Porridge with Tiger Nuts (Fiber and Calcium)",
    "Boiled Unripe Plantain with Spinach Stew (Blood sugar management)",
    "Ampesie with Cabbage Stew (Cabbage provides excellent water/fiber)",
    "Kofi Brokeman (Roasted Plantain & Peanuts for sustained energy)",
    "Fufu with Groundnut Soup",
    "Banku with Okro Stew (Slippery texture aids digestion)",
    "Rice and Beans (Strictly minimal oil)",
    "Wheat Porridge with Milk",
    "Boiled Yam with Palava Sauce",
    "Light Chicken Soup with Rice",
    "Red Red with minimal palm oil",
    "Fruit salad (Home-prepared) with Tiger Nut Pudding",
  ],
};

// ─── Utility helpers ─────────────────────────────────────────────────────────

export type SafetyResult =
  | { level: "dangerous"; message: string }
  | { level: "caution"; message: string }
  | { level: "ok"; message: null };

export function checkFoodSafety(input: string): SafetyResult {
  const lower = input.toLowerCase().trim();
  for (const [keyword, message] of Object.entries(FOOD_SAFETY_CHECKER.dangerous_keywords)) {
    if (lower.includes(keyword)) return { level: "dangerous", message };
  }
  for (const [keyword, message] of Object.entries(FOOD_SAFETY_CHECKER.caution_keywords)) {
    if (lower.includes(keyword)) return { level: "caution", message };
  }
  return { level: "ok", message: null };
}

export type SnackResult =
  | { type: "high_sugar"; message: string; alternatives: string[] }
  | { type: "high_sodium"; message: string; alternatives: string[] }
  | { type: "ok"; message: null };

export function analyzeSnack(input: string): SnackResult {
  const lower = input.toLowerCase().trim();
  for (const kw of SNACK_ANALYZER_RULES.high_sugar_keywords) {
    if (lower.includes(kw)) {
      return {
        type: "high_sugar",
        message: SNACK_ANALYZER_RULES.strict_rejection_message,
        alternatives: SNACK_ANALYZER_RULES.healthy_snack_recommendations,
      };
    }
  }
  for (const kw of SNACK_ANALYZER_RULES.high_sodium_keywords) {
    if (lower.includes(kw)) {
      return {
        type: "high_sodium",
        message: SNACK_ANALYZER_RULES.strict_rejection_message,
        alternatives: SNACK_ANALYZER_RULES.healthy_snack_recommendations,
      };
    }
  }
  return { type: "ok", message: null };
}
