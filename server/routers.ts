import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  type FitnessPlan,
  type MentalHealthPlan,
  type NutritionPlan,
} from "../drizzle/schema";
import { invokeLLM } from "./_core/llm";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { paymentRouter } from "./payment.router";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createIntakeResponse,
  createNotification,
  createWeeklyCheckin,
  createWellnessPlan,
  getActivePlanByUserId,
  getChatHistory,
  getCheckinsByPlanId,
  getIntakeById,
  getIntakeByUserId,
  getNotificationsByUserId,
  getWellnessPlanById,
  getWellnessPlansByUserId,
  markAllNotificationsRead,
  markNotificationRead,
  saveChatMessage,
  updateWellnessPlan,
} from "./db";

// ─── AI Plan Generation Prompt ─────────────────────────────────────────
function buildPlanPrompt(intake: any): string {
  return `You are VitalForge AI, an expert personal wellness coach. Generate a comprehensive, personalized 4-week wellness plan based on the following user data.

USER PROFILE:
- Name: ${intake.name || "User"}
- Age: ${intake.age}, Gender: ${intake.gender}, Weight: ${intake.weight} lbs, Height: ${intake.height} inches
- Primary Goal: ${intake.primaryGoal}
- Secondary Goals: ${JSON.stringify(intake.secondaryGoals || [])}
- Target Weight: ${intake.targetWeight || "Not specified"} lbs
- Timeline: ${intake.timelineWeeks || "4 weeks"}

FITNESS:
- Level: ${intake.fitnessLevel}
- Equipment: ${JSON.stringify(intake.equipment || [])}
- Workout Days/Week: ${intake.workoutDaysPerWeek}
- Session Duration: ${intake.sessionDurationMinutes} minutes
- Injuries: ${intake.hasInjuries ? intake.injuries : "None"}
- Current Routine: ${intake.currentRoutine || "None"}

NUTRITION:
- Dietary Preferences: ${JSON.stringify(intake.dietaryPreferences || [])}
- Food Allergies: ${intake.foodAllergies || "None"}
- Meals Per Day: ${intake.mealsPerDay}
- Water Goal: ${intake.waterIntakeLiters} liters/day

MENTAL HEALTH:
- Stress Level: ${intake.stressLevel}/10
- Sleep: ${intake.sleepHoursPerNight} hours/night
- Mental Health Goals: ${JSON.stringify(intake.mentalHealthGoals || [])}
- Current Practice: ${intake.currentMindfulnessPractice || "None"}

SCHEDULE:
- Available Times: ${JSON.stringify(intake.availableTimeSlots || [])}
- Weekly Schedule: ${JSON.stringify(intake.weeklySchedule || {})}

Generate a complete JSON response with exactly this structure. Be specific, practical, and personalized:

{
  "fitnessPlan": {
    "overview": "2-3 sentence overview of the fitness approach",
    "weeklySchedule": [
      {
        "day": "Monday",
        "focus": "Upper Body Strength",
        "warmup": ["5 min light cardio", "arm circles", "shoulder rolls"],
        "exercises": [
          {
            "name": "Exercise Name",
            "sets": 3,
            "reps": "8-12",
            "restSeconds": 90,
            "formCue": "Key form tip",
            "progressionRule": "When to increase weight/reps",
            "equipment": "Required equipment"
          }
        ],
        "cooldown": ["stretch 1", "stretch 2"],
        "duration": 45,
        "isRestDay": false
      }
    ],
    "progressionRules": ["Rule 1", "Rule 2", "Rule 3"],
    "equipmentNeeded": ["item1", "item2"]
  },
  "nutritionPlan": {
    "overview": "2-3 sentence overview of the nutrition approach",
    "dailyCalorieTarget": 2200,
    "macroTargets": { "protein": 180, "carbs": 220, "fat": 70 },
    "weeklyMealPlan": [
      {
        "day": "Monday",
        "breakfast": {
          "name": "Meal Name",
          "calories": 450,
          "protein": 35,
          "carbs": 45,
          "fat": 12,
          "ingredients": ["ingredient 1", "ingredient 2"],
          "instructions": "Brief preparation instructions",
          "prepTime": 10,
          "imagePrompt": "A detailed description for generating a food image"
        },
        "lunch": { "name": "...", "calories": 550, "protein": 40, "carbs": 55, "fat": 18, "ingredients": [], "instructions": "", "prepTime": 15, "imagePrompt": "" },
        "dinner": { "name": "...", "calories": 650, "protein": 50, "carbs": 60, "fat": 22, "ingredients": [], "instructions": "", "prepTime": 20, "imagePrompt": "" },
        "snacks": [{ "name": "...", "calories": 200, "protein": 15, "carbs": 20, "fat": 8, "ingredients": [], "instructions": "", "prepTime": 5, "imagePrompt": "" }],
        "totalCalories": 1850,
        "totalProtein": 140,
        "totalCarbs": 180,
        "totalFat": 60
      }
    ],
    "groceryList": ["item1", "item2"],
    "hydrationGoal": "Drink 8-10 glasses of water daily",
    "supplementSuggestions": ["suggestion1", "suggestion2"]
  },
  "mentalHealthPlan": {
    "overview": "2-3 sentence overview of the mental wellness approach",
    "weeklyHabits": [
      {
        "day": "Monday",
        "habit": "Habit name",
        "duration": 5,
        "type": "breathing",
        "prompt": "Specific instruction or journal prompt"
      }
    ],
    "weeklyResetCheckin": "Weekly reflection question",
    "stressManagementTips": ["tip1", "tip2", "tip3"],
    "sleepHygieneProtocol": ["protocol1", "protocol2", "protocol3"],
    "affirmations": ["affirmation1", "affirmation2", "affirmation3"]
  }
}

Ensure the plan is:
1. Realistic and achievable for the user's fitness level
2. Respects all dietary preferences and allergies
3. Fits within the available time slots
4. Addresses injuries with appropriate modifications
5. Includes progressive overload for fitness
6. Has varied, practical meals with real recipes
7. Provides actionable mental wellness habits`;
}

// ─── Router ────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Intake ──────────────────────────────────────────────────────
  intake: router({
    submit: protectedProcedure
      .input(
        z.object({
          name: z.string().optional(),
          age: z.string(),
          weight: z.string(),
          height: z.string(),
          gender: z.string(),
          primaryGoal: z.string(),
          secondaryGoals: z.array(z.string()).default([]),
          targetWeight: z.string().optional(),
          timelineWeeks: z.string().optional(),
          fitnessLevel: z.enum(["beginner", "intermediate", "advanced"]),
          currentRoutine: z.string().optional(),
          equipment: z.array(z.string()).default([]),
          workoutDaysPerWeek: z.string().default("3"),
          sessionDurationMinutes: z.string().default("45"),
          hasInjuries: z.boolean().default(false),
          injuries: z.string().optional(),
          dietaryPreferences: z.array(z.string()).default([]),
          foodAllergies: z.string().optional(),
          mealsPerDay: z.string().default("3"),
          waterIntakeLiters: z.string().default("2"),
          stressLevel: z.string().default("5"),
          sleepHoursPerNight: z.string().default("7"),
          mentalHealthGoals: z.array(z.string()).default([]),
          currentMindfulnessPractice: z.string().optional(),
          availableTimeSlots: z.array(z.string()).default([]),
          weeklySchedule: z.record(z.string(), z.string()).default({}),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const requiresDoctorConsult = input.hasInjuries ||
          parseInt(input.age) > 65 ||
          parseInt(input.stressLevel) >= 9;

        const intakeId = await createIntakeResponse({
          userId: ctx.user.id,
          age: parseInt(input.age),
          weight: parseInt(input.weight),
          height: parseInt(input.height),
          gender: input.gender,
          primaryGoal: input.primaryGoal,
          secondaryGoals: input.secondaryGoals,
          targetWeight: input.targetWeight ? parseInt(input.targetWeight) : undefined,
          timelineWeeks: input.timelineWeeks ? parseInt(input.timelineWeeks) : 4,
          fitnessLevel: input.fitnessLevel,
          currentRoutine: input.currentRoutine,
          equipment: input.equipment,
          workoutDaysPerWeek: parseInt(input.workoutDaysPerWeek),
          sessionDurationMinutes: parseInt(input.sessionDurationMinutes),
          hasInjuries: input.hasInjuries,
          injuries: input.injuries,
          dietaryPreferences: input.dietaryPreferences,
          foodAllergies: input.foodAllergies,
          mealsPerDay: parseInt(input.mealsPerDay),
          waterIntakeLiters: parseInt(input.waterIntakeLiters),
          stressLevel: parseInt(input.stressLevel),
          sleepHoursPerNight: parseInt(input.sleepHoursPerNight),
          mentalHealthGoals: input.mentalHealthGoals,
          currentMindfulnessPractice: input.currentMindfulnessPractice,
          availableTimeSlots: input.availableTimeSlots,
          weeklySchedule: input.weeklySchedule,
          requiresDoctorConsult,
        });

        // Create a plan record in "generating" state
        const planId = await createWellnessPlan({
          userId: ctx.user.id,
          intakeId,
          weekNumber: 1,
          status: "generating",
        });

        return { planId, intakeId };
      }),

    getLatest: protectedProcedure.query(async ({ ctx }) => {
      const intakes = await getIntakeByUserId(ctx.user.id);
      return intakes[0] || null;
    }),
  }),

  // ─── Plans ───────────────────────────────────────────────────────
  plan: router({
    generate: protectedProcedure
      .input(z.object({ planId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const plan = await getWellnessPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Plan not found" });
        }
        const intake = await getIntakeById(plan.intakeId);
        if (!intake) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Intake not found" });
        }

        try {
          const prompt = buildPlanPrompt(intake);
          const response = await invokeLLM({
            messages: [
              { role: "system", content: "You are VitalForge AI, an expert wellness coach. Always respond with valid JSON only, no markdown code blocks." },
              { role: "user", content: prompt },
            ],
            response_format: { type: "json_object" },
          } as any);

          const content = response.choices[0].message.content as string;
          const parsed = JSON.parse(content);

          await updateWellnessPlan(input.planId, {
            status: "active",
            fitnessPlan: parsed.fitnessPlan as FitnessPlan,
            nutritionPlan: parsed.nutritionPlan as NutritionPlan,
            mentalHealthPlan: parsed.mentalHealthPlan as MentalHealthPlan,
          });

          // Create welcome notification
          await createNotification({
            userId: ctx.user.id,
            type: "milestone",
            title: "Your Wellness Plan is Ready! 🎉",
            message: `Your personalized 4-week plan has been generated. Time to forge your best self!`,
            isRead: false,
          });

          return { success: true };
        } catch (error) {
          await updateWellnessPlan(input.planId, { status: "generating" });
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to generate plan" });
        }
      }),

    getById: protectedProcedure
      .input(z.object({ planId: z.number() }))
      .query(async ({ ctx, input }) => {
        const plan = await getWellnessPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Plan not found" });
        }
        return plan;
      }),

    getActive: protectedProcedure.query(async ({ ctx }) => {
      return getActivePlanByUserId(ctx.user.id);
    }),

    getAll: protectedProcedure.query(async ({ ctx }) => {
      return getWellnessPlansByUserId(ctx.user.id);
    }),

    adjust: protectedProcedure
      .input(
        z.object({
          planId: z.number(),
          weightChange: z.number().optional(),
          energyLevel: z.number().min(1).max(10),
          missedWorkouts: z.number().min(0).max(7),
          adherenceNotes: z.string().optional(),
          mood: z.number().min(1).max(10),
          sleepQuality: z.number().min(1).max(10),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const plan = await getWellnessPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Plan not found" });
        }

        // Save the check-in
        await createWeeklyCheckin({
          userId: ctx.user.id,
          planId: input.planId,
          weekNumber: plan.weekNumber,
          weightChange: input.weightChange,
          energyLevel: input.energyLevel,
          missedWorkouts: input.missedWorkouts,
          adherenceNotes: input.adherenceNotes,
          mood: input.mood,
          sleepQuality: input.sleepQuality,
        });

        const intake = await getIntakeById(plan.intakeId);
        const newWeek = plan.weekNumber + 1;

        const adjustPrompt = `You are VitalForge AI. The user has completed Week ${plan.weekNumber} of their wellness plan. 
        
Weekly Check-in Data:
- Weight Change: ${input.weightChange !== undefined ? `${input.weightChange / 10} lbs` : "Not tracked"}
- Energy Level: ${input.energyLevel}/10
- Missed Workouts: ${input.missedWorkouts}
- Mood: ${input.mood}/10
- Sleep Quality: ${input.sleepQuality}/10
- Notes: ${input.adherenceNotes || "None"}

Original Plan Context:
- Primary Goal: ${intake?.primaryGoal}
- Fitness Level: ${intake?.fitnessLevel}
- Equipment: ${JSON.stringify(intake?.equipment)}
- Dietary Preferences: ${JSON.stringify(intake?.dietaryPreferences)}

Current Fitness Plan (Week ${plan.weekNumber}):
${JSON.stringify(plan.fitnessPlan?.weeklySchedule?.slice(0, 2), null, 2)}

Generate an adjusted Week ${newWeek} plan in the same JSON format as before. 
- If energy is low (< 5), reduce intensity by 10-15%
- If missed workouts > 2, simplify the schedule
- If energy is high (> 7), increase progressive overload
- Adjust nutrition if weight change doesn't match goals
- Update mental wellness habits based on mood and sleep quality

Return the same JSON structure with fitnessPlan, nutritionPlan, and mentalHealthPlan.`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: "You are VitalForge AI. Respond with valid JSON only." },
              { role: "user", content: adjustPrompt },
            ],
            response_format: { type: "json_object" },
          } as any);

          const content = response.choices[0].message.content as string;
          const parsed = JSON.parse(content);

          // Create new plan for next week
          const newPlanId = await createWellnessPlan({
            userId: ctx.user.id,
            intakeId: plan.intakeId,
            weekNumber: newWeek,
            status: "active",
            fitnessPlan: parsed.fitnessPlan as FitnessPlan,
            nutritionPlan: parsed.nutritionPlan as NutritionPlan,
            mentalHealthPlan: parsed.mentalHealthPlan as MentalHealthPlan,
          });

          // Archive old plan
          await updateWellnessPlan(input.planId, { status: "completed" });

          // Notify
          await createNotification({
            userId: ctx.user.id,
            type: "adjustment",
            title: `Week ${newWeek} Plan Ready!`,
            message: `Your adjusted Week ${newWeek} plan is ready based on your check-in feedback.`,
            isRead: false,
          });

          return { success: true, newPlanId };
        } catch (error) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to adjust plan" });
        }
      }),

    generatePdf: protectedProcedure
      .input(z.object({ planId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const plan = await getWellnessPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Plan not found" });
        }
        // Return plan data for client-side PDF generation
        return { plan };
      }),
  }),

  // ─── Chat ─────────────────────────────────────────────────────────
  chat: router({
    getHistory: protectedProcedure
      .input(z.object({ planId: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return getChatHistory(ctx.user.id, input.planId);
      }),

    send: protectedProcedure
      .input(
        z.object({
          message: z.string().min(1).max(2000),
          planId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Save user message
        await saveChatMessage({
          userId: ctx.user.id,
          planId: input.planId,
          role: "user",
          content: input.message,
        });

        // Get plan context if available
        let planContext = "";
        if (input.planId) {
          const plan = await getWellnessPlanById(input.planId);
          if (plan) {
            planContext = `
Current user's active plan context:
- Week: ${plan.weekNumber}
- Fitness Overview: ${plan.fitnessPlan?.overview || "N/A"}
- Nutrition Overview: ${plan.nutritionPlan?.overview || "N/A"}
- Mental Health Overview: ${plan.mentalHealthPlan?.overview || "N/A"}
`;
          }
        }

        // Get recent chat history for context
        const history = await getChatHistory(ctx.user.id, input.planId, 10);
        const historyMessages = history.slice(-8).map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }));

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `You are VitalForge AI, a supportive, knowledgeable personal wellness coach. You help users with their fitness, nutrition, and mental health plans. Be encouraging, specific, and practical. Keep responses concise (under 200 words unless asked for detail).${planContext}

Important: Always remind users that your advice is not medical advice and they should consult a doctor for medical concerns.`,
            },
            ...historyMessages,
            { role: "user", content: input.message },
          ],
        });

        const aiContent = response.choices[0].message.content as string;

        // Save AI response
        await saveChatMessage({
          userId: ctx.user.id,
          planId: input.planId,
          role: "assistant",
          content: aiContent,
        });

        return { message: aiContent };
      }),
  }),

  // ─── Notifications ────────────────────────────────────────────────
  notifications: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return getNotificationsByUserId(ctx.user.id);
    }),

    markRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await markNotificationRead(input.id);
        return { success: true };
      }),

    markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
      await markAllNotificationsRead(ctx.user.id);
      return { success: true };
    }),

    sendWeeklyReminder: protectedProcedure.mutation(async ({ ctx }) => {
      const plan = await getActivePlanByUserId(ctx.user.id);
      if (!plan) return { success: false };

      await createNotification({
        userId: ctx.user.id,
        type: "reminder",
        title: "Weekly Check-in Reminder",
        message: `It's time for your Week ${plan.weekNumber} check-in! Share your progress and get your adjusted plan for next week.`,
        isRead: false,
      });

      return { success: true };
    }),
  }),

  // ─── Profile ──────────────────────────────────────────────────────
  payments: paymentRouter,

  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return ctx.user;
    }),

    getStats: protectedProcedure.query(async ({ ctx }) => {
      const plans = await getWellnessPlansByUserId(ctx.user.id);
      const checkins = plans.length > 0
        ? await getCheckinsByPlanId(plans[0].id)
        : [];
      return {
        totalPlans: plans.length,
        completedWeeks: checkins.length,
        activePlan: plans.find((p) => p.status === "active") || null,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
