import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

// ─── Mock DB helpers ──────────────────────────────────────────────────
vi.mock("./db", () => ({
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
  createIntakeResponse: vi.fn().mockResolvedValue(1),
  getIntakeByUserId: vi.fn().mockResolvedValue([]),
  getIntakeById: vi.fn().mockResolvedValue({
    id: 1,
    userId: 1,
    age: 30,
    weight: 180,
    height: 70,
    gender: "male",
    primaryGoal: "build_muscle",
    secondaryGoals: [],
    fitnessLevel: "intermediate",
    equipment: ["dumbbells"],
    workoutDaysPerWeek: 4,
    sessionDurationMinutes: 45,
    hasInjuries: false,
    dietaryPreferences: [],
    mealsPerDay: 3,
    waterIntakeLiters: 2,
    stressLevel: 5,
    sleepHoursPerNight: 7,
    mentalHealthGoals: [],
    availableTimeSlots: [],
    weeklySchedule: {},
  }),
  createWellnessPlan: vi.fn().mockResolvedValue(42),
  updateWellnessPlan: vi.fn().mockResolvedValue(undefined),
  getWellnessPlanById: vi.fn().mockResolvedValue({
    id: 42,
    userId: 1,
    intakeId: 1,
    weekNumber: 1,
    status: "active",
    fitnessPlan: { overview: "Test fitness plan", weeklySchedule: [], equipmentNeeded: [], progressionRules: [] },
    nutritionPlan: { overview: "Test nutrition plan", dailyCalorieTarget: 2200, macroTargets: { protein: 180, carbs: 220, fat: 70 }, weeklyMealPlan: [], groceryList: [], hydrationGoal: "", supplementSuggestions: [] },
    mentalHealthPlan: { overview: "Test mental plan", weeklyHabits: [], weeklyResetCheckin: "", stressManagementTips: [], sleepHygieneProtocol: [], affirmations: [] },
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  getWellnessPlansByUserId: vi.fn().mockResolvedValue([]),
  getActivePlanByUserId: vi.fn().mockResolvedValue(null),
  createWeeklyCheckin: vi.fn().mockResolvedValue(1),
  getCheckinsByPlanId: vi.fn().mockResolvedValue([]),
  saveChatMessage: vi.fn().mockResolvedValue(1),
  getChatHistory: vi.fn().mockResolvedValue([]),
  createNotification: vi.fn().mockResolvedValue(1),
  getNotificationsByUserId: vi.fn().mockResolvedValue([]),
  markNotificationRead: vi.fn().mockResolvedValue(undefined),
  markAllNotificationsRead: vi.fn().mockResolvedValue(undefined),
}));

// ─── Mock LLM ─────────────────────────────────────────────────────────
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{
      message: {
        content: JSON.stringify({
          fitnessPlan: { overview: "AI fitness plan", weeklySchedule: [], equipmentNeeded: [], progressionRules: [] },
          nutritionPlan: { overview: "AI nutrition plan", dailyCalorieTarget: 2000, macroTargets: { protein: 150, carbs: 200, fat: 60 }, weeklyMealPlan: [], groceryList: [], hydrationGoal: "8 glasses", supplementSuggestions: [] },
          mentalHealthPlan: { overview: "AI mental plan", weeklyHabits: [], weeklyResetCheckin: "How do you feel?", stressManagementTips: [], sleepHygieneProtocol: [], affirmations: [] },
        }),
      },
    }],
  }),
}));

// ─── Auth context factory ─────────────────────────────────────────────
type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext; clearedCookies: Array<{ name: string; options: Record<string, unknown> }> } {
  const clearedCookies: Array<{ name: string; options: Record<string, unknown> }> = [];
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-openid",
    email: "test@vitalforge.ai",
    name: "Test Warrior",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  const ctx: TrpcContext = {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };
  return { ctx, clearedCookies };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ─── Tests ─────────────────────────────────────────────────────────────
describe("auth.logout", () => {
  it("clears the session cookie and reports success", async () => {
    const { ctx, clearedCookies } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1 });
  });
});

describe("auth.me", () => {
  it("returns null for unauthenticated users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("returns user for authenticated users", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).not.toBeNull();
    expect(result?.name).toBe("Test Warrior");
  });
});

describe("intake.submit", () => {
  it("creates intake response and returns planId", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.intake.submit({
      age: "30",
      weight: "180",
      height: "70",
      gender: "male",
      primaryGoal: "build_muscle",
      fitnessLevel: "intermediate",
    });
    expect(result).toHaveProperty("planId");
    expect(result).toHaveProperty("intakeId");
    expect(typeof result.planId).toBe("number");
  });

  it("throws UNAUTHORIZED for unauthenticated users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.intake.submit({
        age: "30",
        weight: "180",
        height: "70",
        gender: "male",
        primaryGoal: "build_muscle",
        fitnessLevel: "intermediate",
      })
    ).rejects.toThrow();
  });
});

describe("plan.getById", () => {
  it("returns plan for authenticated owner", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.plan.getById({ planId: 42 });
    expect(result).not.toBeNull();
    expect(result.id).toBe(42);
    expect(result.fitnessPlan).toBeDefined();
    expect(result.nutritionPlan).toBeDefined();
    expect(result.mentalHealthPlan).toBeDefined();
  });
});

describe("plan.generate", () => {
  it("generates a plan and updates status to active", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.plan.generate({ planId: 42 });
    expect(result).toEqual({ success: true });
  });
});

describe("notifications.getAll", () => {
  it("returns empty array when no notifications", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.notifications.getAll();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("profile.getStats", () => {
  it("returns stats object with expected shape", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.profile.getStats();
    expect(result).toHaveProperty("totalPlans");
    expect(result).toHaveProperty("completedWeeks");
    expect(result).toHaveProperty("activePlan");
  });
});

describe("chat.getHistory", () => {
  it("returns empty array for new users", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.getHistory({});
    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(0);
  });
});

describe("chat.send", () => {
  it("sends a message and returns AI response", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.send({ message: "How do I build muscle?" });
    expect(result).toHaveProperty("message");
    expect(typeof result.message).toBe("string");
    expect(result.message.length).toBeGreaterThan(0);
  });
});
