// ─── Baby milestone data per gestational week ────────────────────────────────

export interface BabyMilestone {
  weekRange: [number, number];
  sizeComparison: string;
  babyUpdate: string;
  criticalNutrient: string;
  nutrientReason: string;
  mamaNote: string;
}

export const BABY_MILESTONES: BabyMilestone[] = [
  {
    weekRange: [1, 4],
    sizeComparison: "a poppy seed",
    babyUpdate: "Implantation is happening. The neural tube — which will become your baby's brain and spinal cord — is forming right now.",
    criticalNutrient: "Folic Acid",
    nutrientReason: "Folic acid is building your baby's brain. Take your clinic supplement every single day without fail.",
    mamaNote: "Every folic acid tablet matters. This week sets the foundation for your baby's intelligence.",
  },
  {
    weekRange: [5, 6],
    sizeComparison: "a lentil",
    babyUpdate: "Your baby's heart has just beaten for the very first time. The eyes, ears and nose are beginning to form.",
    criticalNutrient: "Iron & B12",
    nutrientReason: "Iron builds the blood that carries oxygen to your baby's brand-new beating heart.",
    mamaNote: "A tiny heartbeat is now depending on the iron in your food. Eat beans, dark greens, and fish.",
  },
  {
    weekRange: [7, 8],
    sizeComparison: "a kidney bean",
    babyUpdate: "All major organs — brain, lungs, liver, kidneys — are forming this week. Tiny fingers are developing.",
    criticalNutrient: "Zinc & Protein",
    nutrientReason: "Zinc is needed for every cell division happening right now. Protein builds every new organ.",
    mamaNote: "No alcohol, no smoking, no herbal teas. Every cell in your baby's body is forming this week.",
  },
  {
    weekRange: [9, 12],
    sizeComparison: "a lime",
    babyUpdate: "Your baby's face is fully formed. Fingernails are growing. Baby can move, though you cannot feel it yet.",
    criticalNutrient: "Folate & Iodine",
    nutrientReason: "The brain is growing 250,000 neurons per minute. Iodine is essential for this brain growth.",
    mamaNote: "Avoid Ayilo (calabash chalk). It blocks mineral absorption during the most critical brain-building window.",
  },
  {
    weekRange: [13, 16],
    sizeComparison: "an avocado",
    babyUpdate: "Baby can hear your voice! The skeleton is hardening from cartilage to bone. Taste buds are forming.",
    criticalNutrient: "Calcium & Vitamin D",
    nutrientReason: "Baby is now borrowing calcium from YOUR bones to build a skeleton. Replenish it with fish and leafy greens.",
    mamaNote: "Speak to your baby — they can now hear you. Your voice is their first comfort in the world.",
  },
  {
    weekRange: [17, 20],
    sizeComparison: "a mango",
    babyUpdate: "You may feel movement (quickening) for the first time! Baby is practising swallowing and already has unique fingerprints.",
    criticalNutrient: "Omega-3 DHA",
    nutrientReason: "Omega-3 DHA is building your baby's brain and developing their eyesight. Eat tilapia and grilled mackerel.",
    mamaNote: "Those fluttery sensations are your baby saying hello. This is the halfway point — you are doing beautifully.",
  },
  {
    weekRange: [21, 24],
    sizeComparison: "a corn cob",
    babyUpdate: "Baby can now open and close their eyes. Rapid brain development is happening. Lungs are developing air sacs.",
    criticalNutrient: "Iron & Protein",
    nutrientReason: "Baby is building muscle mass and blood volume is increasing 50%. Iron and protein demand is at its peak.",
    mamaNote: "Kontomire stew, waakye with fish, and moin moin are your best friends right now.",
  },
  {
    weekRange: [25, 28],
    sizeComparison: "a large papaya",
    babyUpdate: "Baby has entered REM sleep and may already be dreaming. Brain waves are similar to a full-term baby. Eyes can detect light.",
    criticalNutrient: "Vitamin C & Iron",
    nutrientReason: "Vitamin C doubles iron absorption. A glass of fresh orange juice with an iron-rich meal gives baby twice the benefit.",
    mamaNote: "Your baby is dreaming. Make their world calm. Rest. Avoid stress. Their brain is listening to everything.",
  },
  {
    weekRange: [29, 32],
    sizeComparison: "a coconut",
    babyUpdate: "Baby is practising breathing movements. The brain is developing rapidly with billions of connections forming every day.",
    criticalNutrient: "DHA & Choline",
    nutrientReason: "DHA and choline are building the myelin sheath — the coating that makes your baby's nerves fire fast and correctly.",
    mamaNote: "Eat eggs — they contain choline which is critical for your baby's memory and intelligence long-term.",
  },
  {
    weekRange: [33, 36],
    sizeComparison: "a pineapple",
    babyUpdate: "Baby is gaining 250g of weight every week. The lungs are nearly mature. Baby is settling into a head-down position.",
    criticalNutrient: "Fibre & Calcium",
    nutrientReason: "Fibre prevents the severe constipation of late pregnancy. Calcium continues building the skeleton as baby gains weight.",
    mamaNote: "Eat fufu with light soup, red red, and boiled unripe plantain. Your digestion needs fibre desperately now.",
  },
  {
    weekRange: [37, 40],
    sizeComparison: "a watermelon",
    babyUpdate: "Baby is considered full term! All organs are mature and ready for life outside the womb. Baby is in final weight-gain mode.",
    criticalNutrient: "Protein & Hydration",
    nutrientReason: "Protein supports final muscle development. Water keeps amniotic fluid levels safe for baby to breathe and move in.",
    mamaNote: "Your body is ready. Stay hydrated, rest frequently, and report ANY unusual signs to your clinic immediately.",
  },
];

export function getMilestoneForWeek(week: number): BabyMilestone {
  const found = BABY_MILESTONES.find((m) => week >= m.weekRange[0] && week <= m.weekRange[1]);
  return found ?? BABY_MILESTONES[BABY_MILESTONES.length - 1];
}

// ─── Ghana ANC (Antenatal Care) visit schedule ─────────────────────────────

export interface ANCVisit {
  visitNumber: number;
  label: string;
  gestationalWeek: number;
  purpose: string[];
  mustBring: string[];
}

export const ANC_SCHEDULE: ANCVisit[] = [
  {
    visitNumber: 1,
    label: "Booking Visit",
    gestationalWeek: 12,
    purpose: [
      "Confirm pregnancy and register at clinic",
      "Full blood panel: anaemia, HIV, malaria, blood group",
      "Blood pressure baseline measurement",
      "Begin Intermittent Preventive Treatment (IPT) for malaria",
      "Receive tetanus toxoid vaccination",
    ],
    mustBring: ["Ghana Health Insurance card", "Previous health records if any", "List of any medications you take"],
  },
  {
    visitNumber: 2,
    label: "16-Week Visit",
    gestationalWeek: 16,
    purpose: [
      "Second IPT dose for malaria prevention",
      "Blood pressure and weight check",
      "Discuss fetal movement and any symptoms",
      "Urine test for protein and glucose",
    ],
    mustBring: ["Antenatal card from first visit", "Any medications given at first visit"],
  },
  {
    visitNumber: 3,
    label: "24-Week Scan",
    gestationalWeek: 24,
    purpose: [
      "Fetal anatomy ultrasound scan (if available)",
      "Third IPT dose",
      "Iron and folic acid supplementation review",
      "Screen for gestational diabetes",
    ],
    mustBring: ["Antenatal card", "Any test results from previous visits"],
  },
  {
    visitNumber: 4,
    label: "28-Week Visit",
    gestationalWeek: 28,
    purpose: [
      "Full blood count to check for anaemia",
      "Fourth IPT dose",
      "Check baby's position",
      "Discuss birth plan and hospital delivery",
    ],
    mustBring: ["Antenatal card", "List of questions for your midwife"],
  },
  {
    visitNumber: 5,
    label: "32-Week Visit",
    gestationalWeek: 32,
    purpose: [
      "Check baby's growth and position",
      "Blood pressure monitoring (pre-eclampsia screening)",
      "Review iron levels",
      "Discuss signs of preterm labour",
    ],
    mustBring: ["Antenatal card", "Hospital bag checklist to review with midwife"],
  },
  {
    visitNumber: 6,
    label: "36-Week Visit",
    gestationalWeek: 36,
    purpose: [
      "Confirm baby is head-down (vertex presentation)",
      "Group B Streptococcus test",
      "Birth plan finalisation",
      "Discuss pain management options",
    ],
    mustBring: ["Packed hospital bag", "Antenatal card", "Birth plan draft"],
  },
  {
    visitNumber: 7,
    label: "38-Week Visit",
    gestationalWeek: 38,
    purpose: [
      "Final growth assessment",
      "Monitor for pre-eclampsia (high BP + swelling + headaches)",
      "Discuss timing of delivery",
      "Check cervix if needed",
    ],
    mustBring: ["Hospital bag", "Antenatal card", "Partner or support person"],
  },
  {
    visitNumber: 8,
    label: "40-Week / Due Date",
    gestationalWeek: 40,
    purpose: [
      "Final check if baby has not arrived",
      "Non-stress test to confirm baby is well",
      "Discuss induction if overdue",
      "Prepare for delivery",
    ],
    mustBring: ["Hospital bag (must be packed and ready)", "Antenatal card", "Support person"],
  },
];

export interface DangerSign {
  sign: string;
  action: string;
}

export const DANGER_SIGNS: DangerSign[] = [
  { sign: "Severe headache that will not go away", action: "Go to hospital IMMEDIATELY — this may be pre-eclampsia." },
  { sign: "Blurred vision or seeing flashing lights", action: "Go to hospital IMMEDIATELY — this is a hypertensive emergency." },
  { sign: "Severe abdominal pain or cramping", action: "Do not wait. Go to the nearest hospital or clinic now." },
  { sign: "Heavy vaginal bleeding", action: "Call for help and go to hospital IMMEDIATELY. Lie down and stay calm." },
  { sign: "Baby has stopped moving for more than 2 hours", action: "Drink cold water and lie on your left side. If no movement in 30 minutes, go to hospital." },
  { sign: "Severe swelling of hands, face and feet", action: "Go to clinic today — this can be a sign of pre-eclampsia." },
  { sign: "High fever (feels very hot to touch)", action: "Go to clinic today — fever in pregnancy can harm the baby." },
  { sign: "Leaking fluid from the vagina before 37 weeks", action: "Go to hospital immediately — your waters may have broken early." },
];

// ─── Utility: compute ANC visit dates from LMP ────────────────────────────────

export function computeANCDates(lmpDateStr: string): Array<ANCVisit & { scheduledDate: Date; isPast: boolean; isNext: boolean }> {
  const lmp = new Date(lmpDateStr);
  const today = new Date();
  let foundNext = false;

  return ANC_SCHEDULE.map((visit) => {
    const scheduledDate = new Date(lmp);
    scheduledDate.setDate(scheduledDate.getDate() + visit.gestationalWeek * 7);
    const isPast = scheduledDate < today;
    const isNext = !isPast && !foundNext;
    if (isNext) foundNext = true;
    return { ...visit, scheduledDate, isPast, isNext };
  });
}

// ─── Compute pregnancy stats from LMP ────────────────────────────────────────

export interface PregnancyStats {
  gestationalWeeks: number;
  gestationalDays: number;
  trimester: 1 | 2 | 3;
  edd: Date;
  daysUntilDue: number;
  percentComplete: number;
}

export function computePregnancyStats(lmpDateStr: string): PregnancyStats {
  const lmp = new Date(lmpDateStr);
  const today = new Date();
  const diffMs = today.getTime() - lmp.getTime();
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const gestationalWeeks = Math.floor(totalDays / 7);
  const gestationalDays = totalDays % 7;
  const trimester: 1 | 2 | 3 = gestationalWeeks <= 12 ? 1 : gestationalWeeks <= 27 ? 2 : 3;
  const edd = new Date(lmp);
  edd.setDate(edd.getDate() + 280);
  const daysUntilDue = Math.max(0, Math.floor((edd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  const percentComplete = Math.min(100, Math.round((totalDays / 280) * 100));
  return { gestationalWeeks, gestationalDays, trimester, edd, daysUntilDue, percentComplete };
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-GH", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
