import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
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
import { useMealPlan } from "@/context/MealPlanContext";

const C = Colors.light;

// ─── Date picker helpers ──────────────────────────────────────────────────────

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function daysInMonth(month: number, year: number) {
  return new Date(year, month, 0).getDate();
}

function DateSelector({
  label,
  day,
  month,
  year,
  onChange,
}: {
  label: string;
  day: number;
  month: number;
  year: number;
  onChange: (d: number, m: number, y: number) => void;
}) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 3 }, (_, i) => currentYear - 2 + i);
  const maxDay = daysInMonth(month, year);
  const days = Array.from({ length: maxDay }, (_, i) => i + 1);

  function adjustDay(d: number, m: number, y: number) {
    const max = daysInMonth(m, y);
    return Math.min(d, max);
  }

  return (
    <View>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.dateRow}>
        <View style={styles.datePart}>
          <Text style={styles.datePartLabel}>Day</Text>
          <ScrollView style={styles.dateScroll} showsVerticalScrollIndicator={false}>
            {days.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.dateItem, d === day && styles.dateItemActive]}
                onPress={() => { Haptics.selectionAsync(); onChange(d, month, year); }}
              >
                <Text style={[styles.dateItemText, d === day && styles.dateItemTextActive]}>
                  {String(d).padStart(2, "0")}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={[styles.datePart, { flex: 2 }]}>
          <Text style={styles.datePartLabel}>Month</Text>
          <ScrollView style={styles.dateScroll} showsVerticalScrollIndicator={false}>
            {MONTHS.map((m, idx) => (
              <TouchableOpacity
                key={m}
                style={[styles.dateItem, idx + 1 === month && styles.dateItemActive]}
                onPress={() => {
                  Haptics.selectionAsync();
                  const newDay = adjustDay(day, idx + 1, year);
                  onChange(newDay, idx + 1, year);
                }}
              >
                <Text style={[styles.dateItemText, idx + 1 === month && styles.dateItemTextActive]}>
                  {m}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.datePart}>
          <Text style={styles.datePartLabel}>Year</Text>
          <ScrollView style={styles.dateScroll} showsVerticalScrollIndicator={false}>
            {years.map((y) => (
              <TouchableOpacity
                key={y}
                style={[styles.dateItem, y === year && styles.dateItemActive]}
                onPress={() => {
                  Haptics.selectionAsync();
                  const newDay = adjustDay(day, month, y);
                  onChange(newDay, month, y);
                }}
              >
                <Text style={[styles.dateItemText, y === year && styles.dateItemTextActive]}>
                  {y}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

// ─── Step components ──────────────────────────────────────────────────────────

function StepWelcome({ onNext }: { onNext: () => void }) {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.welcomeEmoji}>🌿</Text>
      <Text style={styles.welcomeTitle}>Welcome to{"\n"}Mama's Plate</Text>
      <Text style={styles.welcomeSubtitle}>
        This app is designed to protect and nourish your growing baby with culturally familiar Ghanaian foods.
      </Text>
      <View style={styles.welcomePoints}>
        {[
          { icon: "heart" as const, text: "Everything is planned around your baby's developmental needs, not cravings" },
          { icon: "calendar" as const, text: "Your hospital visit dates will be calculated and tracked for you" },
          { icon: "shield" as const, text: "Food safety checks guard against anything that could harm your baby" },
        ].map((pt, i) => (
          <View key={i} style={styles.welcomePoint}>
            <View style={styles.welcomePointIcon}>
              <Feather name={pt.icon} size={16} color={C.primary} />
            </View>
            <Text style={styles.welcomePointText}>{pt.text}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity style={styles.primaryBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onNext(); }} activeOpacity={0.85}>
        <Text style={styles.primaryBtnText}>Start Setup</Text>
        <Feather name="arrow-right" size={18} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function StepName({ onNext }: { name: string; onNext: (name: string) => void }) {
  const [value, setValue] = useState("");
  const isValid = value.trim().length >= 2;

  return (
    <View style={styles.stepContainer}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepNum}>Step 1 of 4</Text>
        <Text style={styles.stepTitle}>What's your name?</Text>
        <Text style={styles.stepSubtitle}>We want to speak to you personally throughout your journey.</Text>
      </View>
      <TextInput
        style={styles.textInput}
        placeholder="e.g. Abena, Akua, Ama..."
        placeholderTextColor={C.textSecondary}
        value={value}
        onChangeText={setValue}
        autoFocus
        autoCapitalize="words"
        returnKeyType="next"
      />
      <TouchableOpacity
        style={[styles.primaryBtn, !isValid && styles.primaryBtnDisabled]}
        onPress={() => { if (isValid) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onNext(value.trim()); } }}
        activeOpacity={0.85}
        disabled={!isValid}
      >
        <Text style={styles.primaryBtnText}>Continue</Text>
        <Feather name="arrow-right" size={18} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function StepLMP({ onNext }: { onNext: (dateStr: string) => void }) {
  const today = new Date();
  const nineMonthsAgo = new Date(today);
  nineMonthsAgo.setMonth(nineMonthsAgo.getMonth() - 9);

  const [day, setDay] = useState(nineMonthsAgo.getDate());
  const [month, setMonth] = useState(nineMonthsAgo.getMonth() + 1);
  const [year, setYear] = useState(nineMonthsAgo.getFullYear());
  const [knowsLMP, setKnowsLMP] = useState<boolean | null>(null);
  const [weeksInput, setWeeksInput] = useState("");

  function handleContinue() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (knowsLMP === false) {
      const weeks = parseInt(weeksInput, 10);
      if (!isNaN(weeks) && weeks > 0 && weeks <= 42) {
        const lmp = new Date();
        lmp.setDate(lmp.getDate() - weeks * 7);
        onNext(lmp.toISOString().slice(0, 10));
      }
      return;
    }
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    onNext(dateStr);
  }

  const canContinue =
    knowsLMP === true ||
    (knowsLMP === false && weeksInput.trim() !== "" && Number(weeksInput) > 0 && Number(weeksInput) <= 42);

  return (
    <View style={styles.stepContainer}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepNum}>Step 2 of 4</Text>
        <Text style={styles.stepTitle}>Your last period date</Text>
        <Text style={styles.stepSubtitle}>
          The date your last menstrual period (LMP) started helps us calculate your baby's exact age and set up your hospital visit schedule.
        </Text>
      </View>

      <View style={styles.knowsRow}>
        {[true, false].map((val) => (
          <TouchableOpacity
            key={String(val)}
            style={[styles.knowsOption, knowsLMP === val && styles.knowsOptionActive]}
            onPress={() => { Haptics.selectionAsync(); setKnowsLMP(val); }}
            activeOpacity={0.8}
          >
            <Text style={[styles.knowsOptionText, knowsLMP === val && styles.knowsOptionTextActive]}>
              {val ? "I know the date" : "I don't remember"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {knowsLMP === true && (
        <DateSelector
          label="First day of your last period"
          day={day}
          month={month}
          year={year}
          onChange={(d, m, y) => { setDay(d); setMonth(m); setYear(y); }}
        />
      )}

      {knowsLMP === false && (
        <View style={styles.weeksBox}>
          <Text style={styles.fieldLabel}>Approximately how many weeks pregnant are you?</Text>
          <Text style={styles.fieldHint}>Your clinic card or antenatal book should have this. Ask your midwife if unsure.</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. 20"
            placeholderTextColor={C.textSecondary}
            value={weeksInput}
            onChangeText={setWeeksInput}
            keyboardType="number-pad"
            maxLength={2}
          />
        </View>
      )}

      {knowsLMP !== null && (
        <TouchableOpacity
          style={[styles.primaryBtn, !canContinue && styles.primaryBtnDisabled]}
          onPress={handleContinue}
          activeOpacity={0.85}
          disabled={!canContinue}
        >
          <Text style={styles.primaryBtnText}>Continue</Text>
          <Feather name="arrow-right" size={18} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
}

function StepProfile({ onNext }: { onNext: (isFirst: boolean, age: string) => void }) {
  const [isFirst, setIsFirst] = useState<boolean | null>(null);
  const [age, setAge] = useState("");

  const canContinue = isFirst !== null;

  return (
    <View style={styles.stepContainer}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepNum}>Step 3 of 4</Text>
        <Text style={styles.stepTitle}>A bit more about you</Text>
        <Text style={styles.stepSubtitle}>This helps us personalise your nutrition guidance for baby's health.</Text>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Is this your first pregnancy?</Text>
        <View style={styles.knowsRow}>
          {[
            { val: true, label: "Yes, first baby" },
            { val: false, label: "I have children" },
          ].map(({ val, label }) => (
            <TouchableOpacity
              key={String(val)}
              style={[styles.knowsOption, isFirst === val && styles.knowsOptionActive]}
              onPress={() => { Haptics.selectionAsync(); setIsFirst(val); }}
              activeOpacity={0.8}
            >
              <Text style={[styles.knowsOptionText, isFirst === val && styles.knowsOptionTextActive]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>How old are you? (optional)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Your age in years"
          placeholderTextColor={C.textSecondary}
          value={age}
          onChangeText={setAge}
          keyboardType="number-pad"
          maxLength={2}
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryBtn, !canContinue && styles.primaryBtnDisabled]}
        onPress={() => { if (canContinue) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onNext(isFirst!, age); } }}
        activeOpacity={0.85}
        disabled={!canContinue}
      >
        <Text style={styles.primaryBtnText}>Continue</Text>
        <Feather name="arrow-right" size={18} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function StepSummary({
  name,
  lmpDate,
  isFirst,
  age,
  onFinish,
}: {
  name: string;
  lmpDate: string;
  isFirst: boolean;
  age: string;
  onFinish: () => void;
}) {
  const { computedStats } = useMealPlan();

  const lmp = new Date(lmpDate);
  const edd = new Date(lmp);
  edd.setDate(edd.getDate() + 280);

  const { gestationalWeeks, gestationalDays, trimester } = computedStats ?? { gestationalWeeks: 0, gestationalDays: 0, trimester: 2 };
  const trimesterLabel = trimester === 1 ? "First Trimester" : trimester === 2 ? "Second Trimester" : "Third Trimester";

  return (
    <View style={styles.stepContainer}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepNum}>Step 4 of 4</Text>
        <Text style={styles.stepTitle}>Here is your profile, {name.split(" ")[0]}!</Text>
        <Text style={styles.stepSubtitle}>We will use this to build a personalised nutrition and checkup plan for your baby.</Text>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Feather name="user" size={16} color={C.primary} />
          <Text style={styles.summaryLabel}>Name</Text>
          <Text style={styles.summaryValue}>{name}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Feather name="calendar" size={16} color={C.primary} />
          <Text style={styles.summaryLabel}>Gestational Age</Text>
          <Text style={styles.summaryValue}>{gestationalWeeks} weeks, {gestationalDays} days</Text>
        </View>
        <View style={styles.summaryRow}>
          <Feather name="activity" size={16} color={C.primary} />
          <Text style={styles.summaryLabel}>Trimester</Text>
          <Text style={styles.summaryValue}>{trimesterLabel}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Feather name="heart" size={16} color="#C0392B" />
          <Text style={styles.summaryLabel}>Due Date (EDD)</Text>
          <Text style={[styles.summaryValue, { color: C.primary, fontFamily: "Inter_700Bold" }]}>
            {edd.toLocaleDateString("en-GH", { day: "numeric", month: "long", year: "numeric" })}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Feather name="info" size={16} color={C.primary} />
          <Text style={styles.summaryLabel}>Pregnancy</Text>
          <Text style={styles.summaryValue}>{isFirst ? "First baby" : "Experienced mama"}{age ? ` • Age ${age}` : ""}</Text>
        </View>
      </View>

      <View style={styles.babyNote}>
        <Text style={styles.babyNoteText}>
          Your 14-day meal plan has been generated for{" "}
          <Text style={{ fontFamily: "Inter_700Bold", color: C.primary }}>{trimesterLabel}</Text>
          {" "}with foods specifically chosen to support your baby's current developmental stage.
        </Text>
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); onFinish(); }} activeOpacity={0.85}>
        <Feather name="check-circle" size={18} color="#fff" />
        <Text style={styles.primaryBtnText}>Start My Journey</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Progress bar ──────────────────────────────────────────────────────────────

function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <View style={styles.progressBarContainer}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.progressSegment,
            i < step ? styles.progressSegmentFilled : styles.progressSegmentEmpty,
          ]}
        />
      ))}
    </View>
  );
}

// ─── Main onboarding screen ──────────────────────────────────────────────────

type Step = "welcome" | "name" | "lmp" | "profile" | "summary";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useMealPlan();

  const [step, setStep] = useState<Step>("welcome");
  const [name, setName] = useState("");
  const [lmpDate, setLmpDate] = useState("");
  const [isFirst, setIsFirst] = useState(true);
  const [age, setAge] = useState("");

  const topPt = Platform.OS === "web" ? 24 : insets.top;

  const STEP_ORDER: Step[] = ["welcome", "name", "lmp", "profile", "summary"];
  const stepNum = STEP_ORDER.indexOf(step) + 1;

  async function handleFinish() {
    await completeOnboarding({ name, lmpDate, isFirstPregnancy: isFirst, age });
    router.replace("/(tabs)/");
  }

  return (
    <View style={[styles.container, { paddingTop: topPt }]}>
      {step !== "welcome" && (
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => { Haptics.selectionAsync(); setStep(STEP_ORDER[STEP_ORDER.indexOf(step) - 1]); }} style={styles.backBtn}>
            <Feather name="arrow-left" size={20} color={C.text} />
          </TouchableOpacity>
          <ProgressBar step={stepNum - 1} total={4} />
        </View>
      )}

      <ScrollView
        contentContainerStyle={[styles.scroll, step === "welcome" && { justifyContent: "center", flex: 1 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {step === "welcome" && <StepWelcome onNext={() => setStep("name")} />}
        {step === "name" && <StepName name={name} onNext={(n) => { setName(n); setStep("lmp"); }} />}
        {step === "lmp" && (
          <StepLMP
            onNext={(d) => {
              setLmpDate(d);
              completeOnboarding({ name, lmpDate: d, isFirstPregnancy: isFirst, age });
              setStep("profile");
            }}
          />
        )}
        {step === "profile" && (
          <StepProfile
            onNext={(f, a) => {
              setIsFirst(f);
              setAge(a);
              setStep("summary");
            }}
          />
        )}
        {step === "summary" && (
          <StepSummary
            name={name}
            lmpDate={lmpDate}
            isFirst={isFirst}
            age={age}
            onFinish={handleFinish}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  topBar: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.surface, alignItems: "center", justifyContent: "center" },
  progressBarContainer: { flex: 1, flexDirection: "row", gap: 6 },
  progressSegment: { flex: 1, height: 4, borderRadius: 2 },
  progressSegmentFilled: { backgroundColor: C.primary },
  progressSegmentEmpty: { backgroundColor: C.border },
  scroll: { paddingHorizontal: 24, paddingBottom: 40 },
  stepContainer: { paddingTop: 16, gap: 20 },
  stepHeader: { gap: 6 },
  stepNum: { fontSize: 12, color: C.primary, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.8 },
  stepTitle: { fontSize: 28, fontFamily: "Inter_700Bold", color: C.text, lineHeight: 34 },
  stepSubtitle: { fontSize: 14, color: C.textSecondary, fontFamily: "Inter_400Regular", lineHeight: 20 },
  welcomeEmoji: { fontSize: 64, textAlign: "center", marginTop: 20 },
  welcomeTitle: { fontSize: 32, fontFamily: "Inter_700Bold", color: C.text, textAlign: "center", lineHeight: 40, marginTop: 8 },
  welcomeSubtitle: { fontSize: 15, color: C.textSecondary, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22, marginHorizontal: 8 },
  welcomePoints: { gap: 12, marginTop: 8 },
  welcomePoint: { flexDirection: "row", alignItems: "flex-start", gap: 12, backgroundColor: C.surface, borderRadius: 12, padding: 14 },
  welcomePointIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: C.primary + "18", alignItems: "center", justifyContent: "center" },
  welcomePointText: { fontSize: 14, color: C.text, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 19 },
  primaryBtn: { backgroundColor: C.primary, borderRadius: 14, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4, marginTop: 8 },
  primaryBtnDisabled: { backgroundColor: C.textSecondary, shadowOpacity: 0 },
  primaryBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  textInput: { backgroundColor: C.surface, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, fontFamily: "Inter_400Regular", color: C.text, borderWidth: 1.5, borderColor: C.border },
  knowsRow: { flexDirection: "row", gap: 10 },
  knowsOption: { flex: 1, backgroundColor: C.surface, borderRadius: 12, paddingVertical: 14, alignItems: "center", borderWidth: 1.5, borderColor: C.border },
  knowsOptionActive: { backgroundColor: C.primary, borderColor: C.primary },
  knowsOptionText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textSecondary, textAlign: "center" },
  knowsOptionTextActive: { color: "#fff" },
  fieldGroup: { gap: 10 },
  fieldLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  fieldHint: { fontSize: 12, color: C.textSecondary, fontFamily: "Inter_400Regular", lineHeight: 17, marginTop: -6 },
  weeksBox: { gap: 8 },
  dateRow: { flexDirection: "row", gap: 10, marginTop: 6 },
  datePart: { flex: 1 },
  datePartLabel: { fontSize: 11, color: C.textSecondary, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 },
  dateScroll: { height: 160, backgroundColor: C.surface, borderRadius: 12, borderWidth: 1, borderColor: C.border },
  dateItem: { paddingVertical: 10, paddingHorizontal: 8, alignItems: "center" },
  dateItemActive: { backgroundColor: C.primary + "20" },
  dateItemText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.text },
  dateItemTextActive: { color: C.primary, fontFamily: "Inter_700Bold" },
  summaryCard: { backgroundColor: C.surface, borderRadius: 16, padding: 16, gap: 12 },
  summaryRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  summaryLabel: { flex: 1, fontSize: 13, color: C.textSecondary, fontFamily: "Inter_400Regular" },
  summaryValue: { fontSize: 14, color: C.text, fontFamily: "Inter_600SemiBold", textAlign: "right", flex: 1.5 },
  babyNote: { backgroundColor: C.secondary + "12", borderRadius: 12, padding: 14, borderWidth: 1, borderColor: C.secondary + "30" },
  babyNoteText: { fontSize: 14, color: C.text, fontFamily: "Inter_400Regular", lineHeight: 20, textAlign: "center" },
});
