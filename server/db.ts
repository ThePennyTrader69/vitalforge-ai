import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  chatMessages,
  intakeResponses,
  notifications,
  users,
  weeklyCheckins,
  wellnessPlans,
  type InsertChatMessage,
  type InsertIntakeResponse,
  type InsertNotification,
  type InsertWeeklyCheckin,
  type InsertWellnessPlan,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Intake Responses ─────────────────────────────────────────────────
export async function createIntakeResponse(data: InsertIntakeResponse) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(intakeResponses).values(data);
  return (result as any).insertId as number;
}

export async function getIntakeByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(intakeResponses).where(eq(intakeResponses.userId, userId)).orderBy(desc(intakeResponses.createdAt));
}

export async function getIntakeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(intakeResponses).where(eq(intakeResponses.id, id)).limit(1);
  return result[0];
}

// ─── Wellness Plans ───────────────────────────────────────────────────
export async function createWellnessPlan(data: InsertWellnessPlan) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(wellnessPlans).values(data);
  return (result as any).insertId as number;
}

export async function updateWellnessPlan(id: number, data: Partial<InsertWellnessPlan>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(wellnessPlans).set(data).where(eq(wellnessPlans.id, id));
}

export async function getWellnessPlanById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(wellnessPlans).where(eq(wellnessPlans.id, id)).limit(1);
  return result[0];
}

export async function getWellnessPlansByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(wellnessPlans).where(eq(wellnessPlans.userId, userId)).orderBy(desc(wellnessPlans.createdAt));
}

export async function getActivePlanByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(wellnessPlans)
    .where(and(eq(wellnessPlans.userId, userId), eq(wellnessPlans.status, "active")))
    .orderBy(desc(wellnessPlans.createdAt))
    .limit(1);
  return result[0];
}

// ─── Weekly Check-ins ─────────────────────────────────────────────────
export async function createWeeklyCheckin(data: InsertWeeklyCheckin) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(weeklyCheckins).values(data);
  return (result as any).insertId as number;
}

export async function getCheckinsByPlanId(planId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(weeklyCheckins).where(eq(weeklyCheckins.planId, planId)).orderBy(desc(weeklyCheckins.createdAt));
}

// ─── Chat Messages ────────────────────────────────────────────────────
export async function saveChatMessage(data: InsertChatMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(chatMessages).values(data);
  return (result as any).insertId as number;
}

export async function getChatHistory(userId: number, planId?: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  const conditions = planId
    ? and(eq(chatMessages.userId, userId), eq(chatMessages.planId, planId))
    : eq(chatMessages.userId, userId);
  return db
    .select()
    .from(chatMessages)
    .where(conditions)
    .orderBy(desc(chatMessages.createdAt))
    .limit(limit)
    .then((rows) => rows.reverse());
}

// ─── Notifications ────────────────────────────────────────────────────
export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(notifications).values(data);
  return (result as any).insertId as number;
}

export async function getNotificationsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(20);
}

export async function markNotificationRead(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
}

export async function markAllNotificationsRead(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
}
