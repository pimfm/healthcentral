export const defaultCategories = [
  { name: "Activity", slug: "activity", color: "amber", icon: "Footprints", sortOrder: 0 },
  { name: "Sleep", slug: "sleep", color: "violet", icon: "Moon", sortOrder: 1 },
  { name: "Health & Body", slug: "health-body", color: "red", icon: "Heart", sortOrder: 2 },
  { name: "Mood", slug: "mood", color: "emerald", icon: "Smile", sortOrder: 3 },
  { name: "Custom", slug: "custom", color: "slate", icon: "Plus", sortOrder: 4 },
] as const;

export const defaultAttributes = [
  // Activity
  { name: "Steps", slug: "steps", unit: "steps", type: "number", categorySlug: "activity", icon: "Footprints", sortOrder: 0 },
  { name: "Active Calories", slug: "active-calories", unit: "kcal", type: "number", categorySlug: "activity", icon: "Flame", sortOrder: 1 },
  { name: "Exercise Minutes", slug: "exercise-minutes", unit: "min", type: "number", categorySlug: "activity", icon: "Timer", sortOrder: 2 },
  { name: "Distance", slug: "distance", unit: "km", type: "number", categorySlug: "activity", icon: "MapPin", sortOrder: 3 },
  { name: "Floors Climbed", slug: "floors-climbed", unit: "floors", type: "number", categorySlug: "activity", icon: "TrendingUp", sortOrder: 4 },

  // Sleep
  { name: "Sleep Duration", slug: "sleep-duration", unit: "hours", type: "number", categorySlug: "sleep", icon: "Moon", sortOrder: 0 },
  { name: "Sleep Quality", slug: "sleep-quality", unit: "/10", type: "rating", categorySlug: "sleep", icon: "Star", sortOrder: 1 },
  { name: "Time to Sleep", slug: "time-to-sleep", unit: "min", type: "number", categorySlug: "sleep", icon: "Clock", sortOrder: 2 },
  { name: "Wake Ups", slug: "wake-ups", unit: "times", type: "number", categorySlug: "sleep", icon: "AlarmClock", sortOrder: 3 },

  // Health & Body
  { name: "Weight", slug: "weight", unit: "kg", type: "number", categorySlug: "health-body", icon: "Scale", sortOrder: 0 },
  { name: "Resting Heart Rate", slug: "resting-heart-rate", unit: "bpm", type: "number", categorySlug: "health-body", icon: "Heart", sortOrder: 1 },
  { name: "Blood Pressure Systolic", slug: "bp-systolic", unit: "mmHg", type: "number", categorySlug: "health-body", icon: "Activity", sortOrder: 2 },
  { name: "Blood Pressure Diastolic", slug: "bp-diastolic", unit: "mmHg", type: "number", categorySlug: "health-body", icon: "Activity", sortOrder: 3 },
  { name: "Body Fat", slug: "body-fat", unit: "%", type: "number", categorySlug: "health-body", icon: "Percent", sortOrder: 4 },

  // Mood
  { name: "Mood", slug: "mood", unit: "/10", type: "rating", categorySlug: "mood", icon: "Smile", sortOrder: 0 },
  { name: "Energy", slug: "energy", unit: "/10", type: "rating", categorySlug: "mood", icon: "Zap", sortOrder: 1 },
  { name: "Stress", slug: "stress", unit: "/10", type: "rating", categorySlug: "mood", icon: "Brain", sortOrder: 2 },
  { name: "Productivity", slug: "productivity", unit: "/10", type: "rating", categorySlug: "mood", icon: "Target", sortOrder: 3 },
] as const;
