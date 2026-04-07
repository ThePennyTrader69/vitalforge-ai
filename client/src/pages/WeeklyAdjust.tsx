import { trpc } from "@/lib/trpc";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Loader2,
  Moon,
  Smile,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";

interface CheckinData {
  weightChange: string;
  weightDirection: "lost" | "gained" | "same";
  energyLevel: string;
  missedWorkouts: string;
  mood: string;
  sleepQuality: string;
  adherenceNotes: string;
}

function ScaleInput({
  label,
  value,
  onChange,
  icon: Icon,
  lowLabel,
  highLabel,
  color,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  icon: any;
  lowLabel: string;
  highLabel: string;
  color: string;
}) {
  const numVal = parseInt(value);
  return (
    <div className="card-void rounded-lg p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-sm flex items-center justify-center" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
        <div>
          <div className="font-condensed text-sm font-bold tracking-wider uppercase text-foreground">{label}</div>
          <div className="font-display text-2xl" style={{ color }}>{value}<span className="font-condensed text-sm text-muted-foreground">/10</span></div>
        </div>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full accent-primary mb-2"
        style={{ accentColor: color }}
      />
      <div className="flex justify-between font-condensed text-xs text-muted-foreground">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
      {/* Visual scale */}
      <div className="flex gap-1 mt-3">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className="flex-1 h-1.5 rounded-full transition-all"
            style={{
              background: i < numVal ? color : "oklch(0.18 0.01 260)",
              opacity: i < numVal ? 0.4 + (i / 10) * 0.6 : 1,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function WeeklyAdjust() {
  const params = useParams<{ planId: string }>();
  const planId = parseInt(params.planId || "0");
  const [, navigate] = useLocation();
  const [submitted, setSubmitted] = useState(false);
  const [newPlanId, setNewPlanId] = useState<number | null>(null);

  const [data, setData] = useState<CheckinData>({
    weightChange: "0",
    weightDirection: "same",
    energyLevel: "7",
    missedWorkouts: "0",
    mood: "7",
    sleepQuality: "7",
    adherenceNotes: "",
  });

  const adjustPlan = (trpc as any).plan.adjust.useMutation({
    onSuccess: (result: any) => {
      setNewPlanId(result.newPlanId);
      setSubmitted(true);
    },
  });

  const update = (key: keyof CheckinData, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    const weightChangeLbs =
      data.weightDirection === "lost"
        ? -parseFloat(data.weightChange) * 10
        : data.weightDirection === "gained"
        ? parseFloat(data.weightChange) * 10
        : 0;

    adjustPlan.mutate({
      planId,
      weightChange: Math.round(weightChangeLbs),
      energyLevel: parseInt(data.energyLevel),
      missedWorkouts: parseInt(data.missedWorkouts),
      mood: parseInt(data.mood),
      sleepQuality: parseInt(data.sleepQuality),
      adherenceNotes: data.adherenceNotes || undefined,
    });
  };

  if (submitted && newPlanId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_50%,oklch(0.78_0.12_75/0.08)_0%,transparent_60%)]" />
        <div className="relative z-10 text-center max-w-lg mx-auto px-6 space-y-8">
          <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto animate-pulse-gold">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-5xl text-chiaroscuro mb-3">PLAN ADJUSTED!</h1>
            <p className="font-condensed text-muted-foreground tracking-wide">
              Your Week {parseInt(params.planId || "1") + 1} plan has been generated based on your feedback.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate(`/dashboard/plan/${newPlanId}`)}
              className="btn-gold px-8 py-4 rounded-sm text-sm flex items-center justify-center gap-2"
            >
              View New Plan <ArrowRight className="w-4 h-4" />
            </button>
            <Link href="/dashboard">
              <button className="btn-outline-gold w-full px-8 py-3 rounded-sm text-sm">
                Back to Dashboard
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Medical Disclaimer */}
      <div className="bg-destructive/5 border-b border-destructive/30 px-4 py-2">
        <p className="font-condensed text-xs text-destructive tracking-wide max-w-4xl mx-auto">
          ⚠️ Not Medical Advice: Plan adjustments are AI-generated. Consult your healthcare provider before making significant changes to your fitness or nutrition plan.
        </p>
      </div>
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_50%_50%_at_60%_30%,oklch(0.78_0.12_75/0.05)_0%,transparent_60%)] pointer-events-none" />

      {/* Header */}
      <div className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <Link href={`/dashboard/plan/${planId}`}>
            <button className="flex items-center gap-2 font-condensed text-xs tracking-wider uppercase text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back to Plan
            </button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-sm flex items-center justify-center bg-primary">
              <Zap className="w-3 h-3 text-primary-foreground" fill="currentColor" />
            </div>
            <span className="font-display text-base tracking-widest">WEEKLY CHECK-IN</span>
          </div>
        </div>
      </div>

      <div className="container py-12 max-w-2xl relative z-10">
        <div className="text-center mb-10">
          <div className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-3">Week Complete</div>
          <h1 className="font-display text-5xl text-chiaroscuro mb-3">HOW DID IT GO?</h1>
          <p className="font-condensed text-muted-foreground tracking-wide">
            Share your honest feedback. The AI will adjust next week's plan to match your real progress.
          </p>
        </div>

        <div className="space-y-4">
          {/* Weight change */}
          <div className="card-glow rounded-lg p-5">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-primary" />
              <div className="font-condensed text-sm font-bold tracking-wider uppercase text-foreground">Weight Change</div>
            </div>
            <div className="flex gap-3 mb-4">
              {[
                { value: "lost" as const, icon: TrendingDown, label: "Lost Weight", color: "oklch(0.7 0.14 150)" },
                { value: "same" as const, icon: Activity, label: "No Change", color: "oklch(0.5 0.01 80)" },
                { value: "gained" as const, icon: TrendingUp, label: "Gained Weight", color: "oklch(0.68 0.16 30)" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update("weightDirection", opt.value)}
                  className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-sm border transition-all ${
                    data.weightDirection === opt.value
                      ? "border-primary/60 bg-primary/10"
                      : "border-border bg-secondary/30 hover:border-primary/30"
                  }`}
                >
                  <opt.icon className="w-4 h-4" style={{ color: opt.color }} />
                  <span className="font-condensed text-xs tracking-wider uppercase text-foreground/80">{opt.label}</span>
                </button>
              ))}
            </div>
            {data.weightDirection !== "same" && (
              <div>
                <label className="block font-condensed text-xs tracking-wider uppercase text-muted-foreground mb-2">
                  How many lbs?
                </label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  step="0.1"
                  value={data.weightChange}
                  onChange={(e) => update("weightChange", e.target.value)}
                  className="w-full px-4 py-3 rounded-sm bg-secondary/50 border border-border text-foreground font-condensed text-sm focus:outline-none focus:border-primary/50 transition-all"
                  placeholder="e.g. 1.5"
                />
              </div>
            )}
          </div>

          {/* Scale inputs */}
          <div className="grid grid-cols-2 gap-4">
            <ScaleInput
              label="Energy Level"
              value={data.energyLevel}
              onChange={(v) => update("energyLevel", v)}
              icon={Zap}
              lowLabel="Exhausted"
              highLabel="Energized"
              color="oklch(0.78 0.12 75)"
            />
            <ScaleInput
              label="Mood"
              value={data.mood}
              onChange={(v) => update("mood", v)}
              icon={Smile}
              lowLabel="Low"
              highLabel="Great"
              color="oklch(0.72 0.13 300)"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <ScaleInput
              label="Sleep Quality"
              value={data.sleepQuality}
              onChange={(v) => update("sleepQuality", v)}
              icon={Moon}
              lowLabel="Poor"
              highLabel="Excellent"
              color="oklch(0.65 0.15 200)"
            />
            <div className="card-void rounded-lg p-5">
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-4 h-4 text-primary" />
                <div className="font-condensed text-sm font-bold tracking-wider uppercase text-foreground">Missed Workouts</div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <button
                    key={n}
                    onClick={() => update("missedWorkouts", String(n))}
                    className={`w-9 h-9 rounded-sm font-condensed text-sm font-bold transition-all ${
                      data.missedWorkouts === String(n)
                        ? "bg-primary/20 border border-primary/60 text-primary"
                        : "bg-secondary/30 border border-border text-muted-foreground hover:border-primary/30"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="font-condensed text-xs text-muted-foreground mt-2 tracking-wide">workouts missed this week</div>
            </div>
          </div>

          {/* Notes */}
          <div className="card-void rounded-lg p-5">
            <label className="block font-condensed text-sm font-bold tracking-wider uppercase text-foreground mb-3">
              Additional Notes (optional)
            </label>
            <textarea
              value={data.adherenceNotes}
              onChange={(e) => update("adherenceNotes", e.target.value)}
              placeholder="How did you feel? Any challenges? What worked well? The AI uses this to personalize your next week..."
              rows={4}
              className="w-full px-4 py-3 rounded-sm bg-secondary/50 border border-border text-foreground font-condensed text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all resize-none"
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={adjustPlan.isPending}
            className="w-full btn-gold py-4 rounded-sm text-base flex items-center justify-center gap-3 disabled:opacity-70"
          >
            {adjustPlan.isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating Next Week's Plan...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                Generate Adjusted Plan
              </>
            )}
          </button>

          {adjustPlan.isError && (
            <p className="text-center font-condensed text-sm text-destructive tracking-wide">
              Failed to adjust plan. Please try again.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
