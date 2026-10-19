export const SECTIONS = {
  yapping: { label: "Yapping", path: "/yapping", emoji: "💬" },
  planner: { label: "Time Management", path: "/planner", emoji: "⏰" },
  mood: { label: "Mood Reflection", path: "/mood", emoji: "🌤️" },
  swot: { label: "SWOT Analysis", path: "/swot", emoji: "🧭" },
  checklist: { label: "Checklist", path: "/checklist", emoji: "✅" },
} as const;

export type SectionKey = keyof typeof SECTIONS;

export const MOODS = [
  { value: 1, emoji: "😢", label: "Awful" },
  { value: 2, emoji: "😕", label: "Low" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "🙂", label: "Good" },
  { value: 5, emoji: "😄", label: "Great" },
];
