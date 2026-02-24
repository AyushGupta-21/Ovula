import { format, formatDistance, differenceInDays, addDays, isToday, isThisMonth, parseISO } from "date-fns";

export const fmtDate = (date, fmt = "d MMM yyyy") =>
  format(typeof date === "string" ? parseISO(date) : date, fmt);

export const fmtDateShort = (date) => fmtDate(date, "d MMM");

export const fmtRelative = (date) =>
  formatDistance(typeof date === "string" ? parseISO(date) : date, new Date(), { addSuffix: true });

export const daysDiff = (a, b) =>
  differenceInDays(
    typeof b === "string" ? parseISO(b) : b,
    typeof a === "string" ? parseISO(a) : a
  );

export const addD = (date, n) => addDays(typeof date === "string" ? parseISO(date) : date, n);

export const isDateToday = (date) => isToday(typeof date === "string" ? parseISO(date) : date);

export const dateToYMD = (date) =>
  (typeof date === "string" ? new Date(date) : date).toISOString().slice(0, 10);

export const todayYMD = () => new Date().toISOString().slice(0, 10);

export const PHASE_COLORS = {
  menstrual:  "var(--phase-menstrual)",
  follicular: "var(--phase-follicular)",
  ovulation:  "var(--phase-ovulation)",
  luteal:     "var(--phase-luteal)",
};

export const PHASE_LABELS = {
  menstrual:  "Menstrual",
  follicular: "Follicular",
  ovulation:  "Ovulation",
  luteal:     "Luteal",
};

export const PHASE_DESCRIPTIONS = {
  menstrual:  "Your body is releasing last month's lining. Rest is a form of strength.",
  follicular: "Estrogen rises. You may feel more energetic, creative, and social.",
  ovulation:  "Peak estrogen. This is often when you feel most yourself — radiant and sharp.",
  luteal:     "Progesterone takes over. You may feel more inward, sensitive, and reflective.",
};

export const CONFIDENCE_LABELS = {
  HIGH:     "High",
  MODERATE: "Moderate",
  LOW:      "Low",
};

export const FLOW_LABELS = {
  NONE:     "None",
  SPOTTING: "Spotting",
  LIGHT:    "Light",
  MODERATE: "Moderate",
  HEAVY:    "Heavy",
};

export const ENERGY_LABELS = ["", "Very low", "Low", "Moderate", "Good", "Great"];
export const PAIN_LABELS   = ["", "None", "Mild", "Moderate", "Strong", "Severe"];

export const EMOTION_OPTIONS = [
  "Calm", "Anxious", "Irritable", "Happy", "Sad", "Focused", "Foggy", "Confident", "Melancholy", "Grateful",
];

export const PHYSICAL_OPTIONS = [
  "Cramps", "Bloating", "Headache", "Acne", "Fatigue", "Nausea", "Tender", "Back pain", "Joint pain", "Spotting",
];

export const FLOW_OPTIONS = ["NONE", "SPOTTING", "LIGHT", "MODERATE", "HEAVY"];
