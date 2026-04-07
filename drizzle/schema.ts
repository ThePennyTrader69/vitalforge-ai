import {
  boolean,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  avatarUrl: text("avatarUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Intake form responses
export const intakeResponses = mysqlTable("intake_responses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  // Personal info
  age: int("age"),
  weight: int("weight"), // in lbs
  height: int("height"), // in inches
  gender: varchar("gender", { length: 32 }),
  // Goals
  primaryGoal: varchar("primaryGoal", { length: 128 }),
  secondaryGoals: json("secondaryGoals").$type<string[]>(),
  targetWeight: int("targetWeight"),
  timelineWeeks: int("timelineWeeks"),
  // Fitness
  fitnessLevel: mysqlEnum("fitnessLevel", ["beginner", "intermediate", "advanced"]),
  currentRoutine: text("currentRoutine"),
  equipment: json("equipment").$type<string[]>(),
  workoutDaysPerWeek: int("workoutDaysPerWeek"),
  sessionDurationMinutes: int("sessionDurationMinutes"),
  injuries: text("injuries"),
  hasInjuries: boolean("hasInjuries").default(false),
  // Diet
  dietaryPreferences: json("dietaryPreferences").$type<string[]>(),
  foodAllergies: text("foodAllergies"),
  mealsPerDay: int("mealsPerDay"),
  waterIntakeLiters: int("waterIntakeLiters"),
  // Mental health
  stressLevel: int("stressLevel"), // 1-10
  sleepHoursPerNight: int("sleepHoursPerNight"),
  mentalHealthGoals: json("mentalHealthGoals").$type<string[]>(),
  currentMindfulnessPractice: text("currentMindfulnessPractice"),
  // Schedule
  availableTimeSlots: json("availableTimeSlots").$type<string[]>(),
  weeklySchedule: json("weeklySchedule").$type<Record<string, string>>(),
  // Flags
  requiresDoctorConsult: boolean("requiresDoctorConsult").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type IntakeResponse = typeof intakeResponses.$inferSelect;
export type InsertIntakeResponse = typeof intakeResponses.$inferInsert;

// Generated wellness plans
export const wellnessPlans = mysqlTable("wellness_plans", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  intakeId: int("intakeId").notNull(),
  weekNumber: int("weekNumber").default(1).notNull(),
  status: mysqlEnum("status", ["generating", "active", "completed", "archived"]).default("generating").notNull(),
  // Structured plan data stored as JSON
  fitnessPlan: json("fitnessPlan").$type<FitnessPlan>(),
  nutritionPlan: json("nutritionPlan").$type<NutritionPlan>(),
  mentalHealthPlan: json("mentalHealthPlan").$type<MentalHealthPlan>(),
  // PDF storage
  pdfUrl: text("pdfUrl"),
  pdfKey: text("pdfKey"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WellnessPlan = typeof wellnessPlans.$inferSelect;
export type InsertWellnessPlan = typeof wellnessPlans.$inferInsert;

// Weekly check-ins for auto-adjust
export const weeklyCheckins = mysqlTable("weekly_checkins", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  planId: int("planId").notNull(),
  weekNumber: int("weekNumber").notNull(),
  weightChange: int("weightChange"), // in tenths of lbs, e.g. 12 = 1.2 lbs
  energyLevel: int("energyLevel"), // 1-10
  missedWorkouts: int("missedWorkouts"),
  adherenceNotes: text("adherenceNotes"),
  mood: int("mood"), // 1-10
  sleepQuality: int("sleepQuality"), // 1-10
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WeeklyCheckin = typeof weeklyCheckins.$inferSelect;
export type InsertWeeklyCheckin = typeof weeklyCheckins.$inferInsert;

// Chat messages
export const chatMessages = mysqlTable("chat_messages", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  planId: int("planId"),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

// Notifications
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["reminder", "milestone", "adjustment", "general"]).notNull(),
  title: varchar("title", { length: 256 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

// ─── Shared plan type definitions ───────────────────────────────────────────

export interface WorkoutDay {
  day: string;
  focus: string;
  warmup: string[];
  exercises: Exercise[];
  cooldown: string[];
  duration: number; // minutes
  isRestDay: boolean;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  formCue: string;
  progressionRule: string;
  equipment: string;
}

export interface FitnessPlan {
  overview: string;
  weeklySchedule: WorkoutDay[];
  progressionRules: string[];
  equipmentNeeded: string[];
}

export interface Meal {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
  instructions: string;
  prepTime: number; // minutes
  imagePrompt: string;
  imageUrl?: string;
}

export interface DayMealPlan {
  day: string;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snacks: Meal[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface NutritionPlan {
  overview: string;
  dailyCalorieTarget: number;
  macroTargets: { protein: number; carbs: number; fat: number };
  weeklyMealPlan: DayMealPlan[];
  groceryList: string[];
  hydrationGoal: string;
  supplementSuggestions: string[];
}

export interface DailyMindfulnessHabit {
  day: string;
  habit: string;
  duration: number; // minutes
  type: "journal" | "breathing" | "meditation" | "gratitude" | "movement";
  prompt: string;
}

export interface MentalHealthPlan {
  overview: string;
  weeklyHabits: DailyMindfulnessHabit[];
  weeklyResetCheckin: string;
  stressManagementTips: string[];
  sleepHygieneProtocol: string[];
  affirmations: string[];
}
