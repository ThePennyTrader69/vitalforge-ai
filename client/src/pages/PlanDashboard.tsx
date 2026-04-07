import { trpc } from "@/lib/trpc";
import {
  Activity,
  Apple,
  ArrowLeft,
  Brain,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Dumbbell,
  Download,
  FileText,
  Heart,
  Loader2,
  MessageCircle,
  RefreshCw,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "wouter";
import type {
  DayMealPlan,
  Exercise,
  FitnessPlan,
  MentalHealthPlan,
  NutritionPlan,
  WorkoutDay,
} from "../../../drizzle/schema";
import { Streamdown } from "streamdown";

// ─── Fitness Tab ──────────────────────────────────────────────────────
function FitnessTab({ plan }: { plan: FitnessPlan }) {
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="card-glow rounded-lg p-6">
        <h3 className="font-condensed text-xs tracking-[0.3em] uppercase text-primary mb-2">Overview</h3>
        <p className="font-condensed text-sm text-muted-foreground leading-relaxed tracking-wide">{plan.overview}</p>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-secondary/30 rounded-sm p-3">
            <div className="font-condensed text-xs text-muted-foreground tracking-wider uppercase mb-1">Equipment Needed</div>
            <div className="flex flex-wrap gap-1 mt-1">
              {plan.equipmentNeeded?.map((e: string) => (
                <span key={e} className="font-condensed text-xs bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded-sm">{e}</span>
              ))}
            </div>
          </div>
          <div className="bg-secondary/30 rounded-sm p-3">
            <div className="font-condensed text-xs text-muted-foreground tracking-wider uppercase mb-1">Progression Rules</div>
            <ul className="space-y-1">
              {plan.progressionRules?.slice(0, 3).map((r: string) => (
                <li key={r} className="font-condensed text-xs text-foreground/70 flex items-start gap-1">
                  <ChevronRight className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-condensed text-xs tracking-[0.3em] uppercase text-muted-foreground">Weekly Schedule</h3>
        {plan.weeklySchedule?.map((day: WorkoutDay) => (
          <div key={day.day} className={`card-void rounded-lg overflow-hidden ${day.isRestDay ? "opacity-60" : ""}`}>
            <button
              onClick={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
              className="w-full flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-sm flex items-center justify-center ${day.isRestDay ? "bg-border/30" : "bg-primary/10 border border-primary/20"}`}>
                  {day.isRestDay ? <Heart className="w-4 h-4 text-muted-foreground" /> : <Dumbbell className="w-4 h-4 text-primary" />}
                </div>
                <div className="text-left">
                  <div className="font-condensed text-sm font-bold tracking-wider uppercase text-foreground">{day.day}</div>
                  <div className="font-condensed text-xs text-muted-foreground tracking-wide">{day.isRestDay ? "Rest & Recovery" : day.focus}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {!day.isRestDay && (
                  <div className="flex items-center gap-1 font-condensed text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {day.duration} min
                  </div>
                )}
                {expandedDay === day.day ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              </div>
            </button>

            {expandedDay === day.day && !day.isRestDay && (
              <div className="px-4 pb-4 space-y-4 border-t border-border/40">
                {day.warmup?.length > 0 && (
                  <div className="pt-3">
                    <div className="font-condensed text-xs tracking-[0.2em] uppercase text-primary/70 mb-2">Warm-Up</div>
                    <div className="flex flex-wrap gap-2">
                      {day.warmup.map((w: string) => (
                        <span key={w} className="font-condensed text-xs bg-secondary/50 border border-border px-2 py-1 rounded-sm text-foreground/70">{w}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="font-condensed text-xs tracking-[0.2em] uppercase text-primary/70 mb-3">Exercises</div>
                  <div className="space-y-3">
                    {day.exercises?.map((ex: Exercise, i: number) => (
                      <div key={i} className="bg-secondary/20 rounded-sm p-3 border border-border/40">
                        <div className="flex items-start justify-between mb-2">
                          <div className="font-condensed text-sm font-bold text-foreground tracking-wide">{ex.name}</div>
                          <div className="flex gap-2">
                            <span className="font-condensed text-xs bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded-sm">{ex.sets}×{ex.reps}</span>
                            <span className="font-condensed text-xs bg-secondary/50 border border-border text-muted-foreground px-2 py-0.5 rounded-sm">{ex.restSeconds}s rest</span>
                          </div>
                        </div>
                        <p className="font-condensed text-xs text-primary/70 tracking-wide mb-1">💡 {ex.formCue}</p>
                        <p className="font-condensed text-xs text-muted-foreground tracking-wide">📈 {ex.progressionRule}</p>
                        {ex.equipment && <p className="font-condensed text-xs text-muted-foreground/60 mt-1">🏋️ {ex.equipment}</p>}
                      </div>
                    ))}
                  </div>
                </div>

                {day.cooldown?.length > 0 && (
                  <div>
                    <div className="font-condensed text-xs tracking-[0.2em] uppercase text-primary/70 mb-2">Cool-Down</div>
                    <div className="flex flex-wrap gap-2">
                      {day.cooldown.map((c: string) => (
                        <span key={c} className="font-condensed text-xs bg-secondary/50 border border-border px-2 py-1 rounded-sm text-foreground/70">{c}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Nutrition Tab ────────────────────────────────────────────────────
function NutritionTab({ plan }: { plan: NutritionPlan }) {
  const [selectedDay, setSelectedDay] = useState(0);
  const days = plan.weeklyMealPlan || [];
  const currentDay = days[selectedDay];

  const MacroBadge = ({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) => (
    <div className="text-center">
      <div className="font-display text-2xl" style={{ color }}>{value}</div>
      <div className="font-condensed text-xs text-muted-foreground tracking-wider uppercase">{label}</div>
      <div className="font-condensed text-xs text-muted-foreground">{unit}</div>
    </div>
  );

  const MealCard = ({ meal, label }: { meal: any; label: string }) => (
    <div className="card-void rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="font-condensed text-xs tracking-[0.2em] uppercase text-primary/70 mb-1">{label}</div>
          <h4 className="font-condensed text-base font-bold text-foreground tracking-wide">{meal?.name}</h4>
        </div>
        <div className="text-right">
          <div className="font-display text-xl text-primary">{meal?.calories}</div>
          <div className="font-condensed text-xs text-muted-foreground">kcal</div>
        </div>
      </div>
      <div className="flex gap-3 mb-3">
        {[
          { label: "P", value: meal?.protein, color: "oklch(0.7 0.14 150)" },
          { label: "C", value: meal?.carbs, color: "oklch(0.78 0.12 75)" },
          { label: "F", value: meal?.fat, color: "oklch(0.72 0.13 300)" },
        ].map((m) => (
          <span key={m.label} className="font-condensed text-xs px-2 py-0.5 rounded-sm border" style={{ borderColor: `${m.color}40`, color: m.color, background: `${m.color}10` }}>
            {m.label}: {m.value}g
          </span>
        ))}
        <span className="font-condensed text-xs text-muted-foreground">⏱ {meal?.prepTime} min</span>
      </div>
      {meal?.ingredients?.length > 0 && (
        <div className="mb-2">
          <div className="font-condensed text-xs text-muted-foreground tracking-wider uppercase mb-1">Ingredients</div>
          <div className="flex flex-wrap gap-1">
            {meal.ingredients.map((ing: string) => (
              <span key={ing} className="font-condensed text-xs bg-secondary/40 border border-border px-2 py-0.5 rounded-sm text-foreground/60">{ing}</span>
            ))}
          </div>
        </div>
      )}
      {meal?.instructions && (
        <p className="font-condensed text-xs text-muted-foreground/70 leading-relaxed tracking-wide">{meal.instructions}</p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Daily targets */}
      <div className="card-glow rounded-lg p-6">
        <h3 className="font-condensed text-xs tracking-[0.3em] uppercase text-primary mb-4">Daily Targets</h3>
        <div className="grid grid-cols-4 gap-4">
          <MacroBadge label="Calories" value={plan.dailyCalorieTarget} unit="kcal" color="oklch(0.78 0.12 75)" />
          <MacroBadge label="Protein" value={plan.macroTargets?.protein} unit="grams" color="oklch(0.7 0.14 150)" />
          <MacroBadge label="Carbs" value={plan.macroTargets?.carbs} unit="grams" color="oklch(0.72 0.13 300)" />
          <MacroBadge label="Fat" value={plan.macroTargets?.fat} unit="grams" color="oklch(0.65 0.15 200)" />
        </div>
        <div className="divider-gold my-4" />
        <p className="font-condensed text-xs text-muted-foreground tracking-wide">{plan.hydrationGoal}</p>
      </div>

      {/* Day selector */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {days.map((day: DayMealPlan, i: number) => (
          <button
            key={day.day}
            onClick={() => setSelectedDay(i)}
            className={`flex-shrink-0 px-4 py-2 rounded-sm font-condensed text-xs tracking-wider uppercase transition-all ${
              selectedDay === i ? "bg-primary/20 border border-primary/60 text-primary" : "bg-secondary/30 border border-border text-muted-foreground hover:border-primary/30"
            }`}
          >
            {day.day}
          </button>
        ))}
      </div>

      {/* Meals for selected day */}
      {currentDay && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold tracking-wider uppercase text-foreground">{currentDay.day}'s Meals</h3>
            <div className="flex gap-3 font-condensed text-xs text-muted-foreground">
              <span>Total: <span className="text-primary">{currentDay.totalCalories} kcal</span></span>
              <span>P: <span className="text-foreground/80">{currentDay.totalProtein}g</span></span>
            </div>
          </div>
          <MealCard meal={currentDay.breakfast} label="Breakfast" />
          <MealCard meal={currentDay.lunch} label="Lunch" />
          <MealCard meal={currentDay.dinner} label="Dinner" />
          {currentDay.snacks?.map((snack: any, i: number) => (
            <MealCard key={i} meal={snack} label={`Snack ${i + 1}`} />
          ))}
        </div>
      )}

      {/* Grocery list */}
      {plan.groceryList?.length > 0 && (
        <div className="card-void rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingCart className="w-4 h-4 text-primary" />
            <h3 className="font-condensed text-xs tracking-[0.3em] uppercase text-primary">Grocery List</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {plan.groceryList.map((item: string) => (
              <div key={item} className="flex items-center gap-2 font-condensed text-xs text-foreground/70">
                <div className="w-1.5 h-1.5 rounded-full bg-primary/50 flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Supplements */}
      {plan.supplementSuggestions?.length > 0 && (
        <div className="card-void rounded-lg p-4">
          <h3 className="font-condensed text-xs tracking-[0.3em] uppercase text-muted-foreground mb-3">Supplement Suggestions</h3>
          <div className="flex flex-wrap gap-2">
            {plan.supplementSuggestions.map((s: string) => (
              <span key={s} className="font-condensed text-xs bg-secondary/40 border border-border px-3 py-1 rounded-full text-foreground/70">{s}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Mental Health Tab ────────────────────────────────────────────────
function MentalHealthTab({ plan }: { plan: MentalHealthPlan }) {
  const typeColors: Record<string, string> = {
    breathing: "oklch(0.65 0.15 200)",
    journal: "oklch(0.78 0.12 75)",
    meditation: "oklch(0.72 0.13 300)",
    gratitude: "oklch(0.7 0.14 150)",
    movement: "oklch(0.68 0.16 30)",
  };

  return (
    <div className="space-y-6">
      <div className="card-glow rounded-lg p-6">
        <h3 className="font-condensed text-xs tracking-[0.3em] uppercase text-primary mb-2">Overview</h3>
        <p className="font-condensed text-sm text-muted-foreground leading-relaxed tracking-wide">{plan.overview}</p>
      </div>

      {/* Daily habits */}
      <div>
        <h3 className="font-condensed text-xs tracking-[0.3em] uppercase text-muted-foreground mb-3">Daily Habits</h3>
        <div className="space-y-3">
          {plan.weeklyHabits?.map((habit: any, i: number) => {
            const color = typeColors[habit.type] || "oklch(0.78 0.12 75)";
            return (
              <div key={i} className="card-void rounded-lg p-4 flex gap-4">
                <div className="w-10 h-10 rounded-sm flex items-center justify-center flex-shrink-0" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                  <Brain className="w-4 h-4" style={{ color }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-condensed text-sm font-bold text-foreground tracking-wide">{habit.day}</div>
                    <div className="flex gap-2">
                      <span className="font-condensed text-xs px-2 py-0.5 rounded-sm border capitalize" style={{ borderColor: `${color}40`, color, background: `${color}10` }}>
                        {habit.type}
                      </span>
                      <span className="font-condensed text-xs text-muted-foreground">{habit.duration} min</span>
                    </div>
                  </div>
                  <div className="font-condensed text-xs font-bold text-foreground/80 mb-1">{habit.habit}</div>
                  <p className="font-condensed text-xs text-muted-foreground/70 leading-relaxed tracking-wide italic">"{habit.prompt}"</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekly reset */}
      <div className="card-glow rounded-lg p-6">
        <h3 className="font-condensed text-xs tracking-[0.3em] uppercase text-primary mb-3">Weekly Reset Check-In</h3>
        <p className="font-condensed text-sm text-foreground/80 leading-relaxed tracking-wide italic">"{plan.weeklyResetCheckin}"</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { title: "Stress Management", items: plan.stressManagementTips, color: "oklch(0.65 0.15 200)" },
          { title: "Sleep Hygiene", items: plan.sleepHygieneProtocol, color: "oklch(0.72 0.13 300)" },
          { title: "Daily Affirmations", items: plan.affirmations, color: "oklch(0.78 0.12 75)" },
        ].map((section) => (
          <div key={section.title} className="card-void rounded-lg p-4">
            <h4 className="font-condensed text-xs tracking-[0.2em] uppercase mb-3" style={{ color: section.color }}>{section.title}</h4>
            <ul className="space-y-2">
              {section.items?.map((item: string, i: number) => (
                <li key={i} className="font-condensed text-xs text-foreground/70 flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5" style={{ background: section.color }} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Plan Dashboard ──────────────────────────────────────────────
export default function PlanDashboard() {
  const params = useParams<{ planId: string }>();
  const planId = parseInt(params.planId || "0");
  const [activeTab, setActiveTab] = useState<"fitness" | "nutrition" | "mental">("fitness");

  const { data: plan, isLoading, error } = (trpc as any).plan.getById.useQuery(
    { planId },
    { enabled: !!planId }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
          <p className="font-condensed text-muted-foreground tracking-widest uppercase text-sm">Loading your plan...</p>
        </div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="font-condensed text-destructive tracking-wide">Plan not found</p>
          <Link href="/dashboard">
            <button className="btn-outline-gold px-6 py-2 rounded-sm text-sm">Back to Dashboard</button>
          </Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "fitness" as const, label: "Fitness", icon: Dumbbell, color: "oklch(0.78 0.12 75)" },
    { id: "nutrition" as const, label: "Nutrition", icon: Apple, color: "oklch(0.7 0.14 150)" },
    { id: "mental" as const, label: "Mental Wellness", icon: Brain, color: "oklch(0.72 0.13 300)" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Medical Disclaimer Banner */}
      <div className="bg-destructive/5 border-b border-destructive/30 px-4 py-3">
        <p className="font-condensed text-xs text-destructive tracking-wide max-w-4xl mx-auto">
          ⚠️ Not Medical Advice: VitalForge AI plans are AI-generated based on your data only. This is not medical advice. Always consult your healthcare provider before starting any new fitness, nutrition, or wellness program.
        </p>
      </div>
      {/* Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_50%_40%_at_70%_20%,oklch(0.78_0.12_75/0.04)_0%,transparent_60%)] pointer-events-none" />

      {/* Header */}
      <div className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <button className="flex items-center gap-2 font-condensed text-xs tracking-wider uppercase text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Dashboard
              </button>
            </Link>
            <div className="w-px h-4 bg-border" />
            <div>
              <div className="font-condensed text-xs text-muted-foreground tracking-wider uppercase">Week {plan.weekNumber}</div>
              <div className="font-display text-lg text-foreground tracking-widest">YOUR WELLNESS PLAN</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href={`/chat/${planId}`}>
              <button className="btn-outline-gold px-4 py-2 rounded-sm text-xs flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5" />
                Chat Coach
              </button>
            </Link>
            <Link href={`/adjust/${planId}`}>
              <button className="btn-outline-gold px-4 py-2 rounded-sm text-xs flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5" />
                Weekly Check-in
              </button>
            </Link>
            <Link href={`/pdf/${planId}`}>
              <button className="btn-gold px-4 py-2 rounded-sm text-xs flex items-center gap-2">
                <Download className="w-3.5 h-3.5" />
                Export PDF
              </button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container py-8 max-w-5xl">
        {/* Tab navigation */}
        <div className="flex gap-2 mb-8 border-b border-border/40 pb-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 font-condensed text-sm tracking-wider uppercase transition-all border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "fitness" && plan.fitnessPlan && (
          <FitnessTab plan={plan.fitnessPlan} />
        )}
        {activeTab === "nutrition" && plan.nutritionPlan && (
          <NutritionTab plan={plan.nutritionPlan} />
        )}
        {activeTab === "mental" && plan.mentalHealthPlan && (
          <MentalHealthTab plan={plan.mentalHealthPlan} />
        )}

        {/* If plan is still generating */}
        {plan.status === "generating" && (
          <div className="text-center py-20 space-y-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
            <h3 className="font-display text-3xl text-chiaroscuro">GENERATING YOUR PLAN...</h3>
            <p className="font-condensed text-muted-foreground tracking-wide">This usually takes 15–30 seconds. Refresh in a moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
