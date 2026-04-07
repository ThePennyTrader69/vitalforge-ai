import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "wouter";

export default function PdfExport() {
  const params = useParams<{ planId: string }>();
  const planId = parseInt(params.planId || "0");
  const [generating, setGenerating] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: planData, isLoading } = (trpc as any).plan.getById.useQuery(
    { planId },
    { enabled: !!planId }
  );

  const handleExport = async () => {
    if (!planData) return;
    setGenerating(true);
    setError(null);

    try {
      // Build HTML content for the PDF
      const plan = planData;
      const fp = plan.fitnessPlan;
      const np = plan.nutritionPlan;
      const mhp = plan.mentalHealthPlan;

      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>VitalForge AI — Week ${plan.weekNumber} Wellness Plan</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Arial', sans-serif; background: #fff; color: #1a1a1a; font-size: 11px; line-height: 1.5; }
  .cover { background: #0a0a0a; color: #fff; padding: 60px 40px; min-height: 200px; }
  .cover h1 { font-size: 36px; font-weight: 900; letter-spacing: 0.3em; text-transform: uppercase; color: #d4a843; margin-bottom: 8px; }
  .cover p { font-size: 12px; letter-spacing: 0.2em; color: #888; text-transform: uppercase; }
  .section { padding: 24px 40px; border-bottom: 1px solid #eee; }
  .section-title { font-size: 18px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.2em; color: #d4a843; margin-bottom: 16px; border-bottom: 2px solid #d4a843; padding-bottom: 8px; }
  .sub-title { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; color: #333; margin: 16px 0 8px; }
  .overview { background: #f9f7f2; border-left: 3px solid #d4a843; padding: 12px 16px; margin-bottom: 16px; font-size: 11px; color: #444; line-height: 1.7; }
  .day-block { margin-bottom: 16px; border: 1px solid #e5e5e5; border-radius: 4px; overflow: hidden; }
  .day-header { background: #f5f5f5; padding: 8px 12px; font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; }
  .day-content { padding: 12px; }
  .exercise { margin-bottom: 8px; padding: 8px; background: #fafafa; border-radius: 2px; }
  .exercise-name { font-weight: 700; font-size: 11px; }
  .exercise-detail { font-size: 10px; color: #666; margin-top: 2px; }
  .meal-block { margin-bottom: 12px; padding: 10px; border: 1px solid #e5e5e5; border-radius: 4px; }
  .meal-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.15em; color: #d4a843; font-weight: 700; margin-bottom: 4px; }
  .meal-name { font-size: 12px; font-weight: 700; margin-bottom: 4px; }
  .macros { display: flex; gap: 12px; font-size: 10px; color: #666; }
  .habit-block { margin-bottom: 8px; padding: 8px 12px; border-left: 2px solid #d4a843; background: #fafafa; }
  .tag { display: inline-block; padding: 2px 8px; border-radius: 2px; font-size: 9px; text-transform: uppercase; letter-spacing: 0.1em; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .stat-box { background: #f9f7f2; padding: 12px; border-radius: 4px; text-align: center; }
  .stat-value { font-size: 24px; font-weight: 900; color: #d4a843; }
  .stat-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.1em; color: #888; }
  ul { padding-left: 16px; }
  li { margin-bottom: 4px; font-size: 10px; color: #555; }
  .page-break { page-break-before: always; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style>
</head>
<body>

<!-- Cover -->
<div class="cover">
  <h1>VitalForge AI</h1>
  <p>Week ${plan.weekNumber} · Personalized Wellness Plan</p>
  <p style="margin-top:8px;font-size:10px;color:#666;">Generated ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
</div>

<!-- Fitness Plan -->
<div class="section">
  <div class="section-title">Fitness Plan</div>
  <div class="overview">${fp?.overview || ""}</div>
  
  <div class="grid-2" style="margin-bottom:16px;">
    <div class="stat-box"><div class="stat-value">${fp?.weeklySchedule?.filter((d: any) => !d.isRestDay).length || 0}</div><div class="stat-label">Workout Days</div></div>
    <div class="stat-box"><div class="stat-value">${fp?.equipmentNeeded?.length || 0}</div><div class="stat-label">Equipment Items</div></div>
  </div>

  ${fp?.weeklySchedule?.map((day: any) => `
  <div class="day-block">
    <div class="day-header">${day.day} — ${day.isRestDay ? "Rest & Recovery" : day.focus} ${!day.isRestDay ? `(${day.duration} min)` : ""}</div>
    ${!day.isRestDay ? `
    <div class="day-content">
      ${day.warmup?.length ? `<div style="margin-bottom:8px;"><strong style="font-size:9px;text-transform:uppercase;letter-spacing:0.1em;color:#888;">Warm-Up:</strong> ${day.warmup.join(" · ")}</div>` : ""}
      ${day.exercises?.map((ex: any) => `
      <div class="exercise">
        <div class="exercise-name">${ex.name} — ${ex.sets} sets × ${ex.reps} reps · ${ex.restSeconds}s rest</div>
        <div class="exercise-detail">💡 ${ex.formCue}</div>
        <div class="exercise-detail">📈 ${ex.progressionRule}</div>
      </div>`).join("") || ""}
      ${day.cooldown?.length ? `<div style="margin-top:8px;"><strong style="font-size:9px;text-transform:uppercase;letter-spacing:0.1em;color:#888;">Cool-Down:</strong> ${day.cooldown.join(" · ")}</div>` : ""}
    </div>` : `<div class="day-content" style="color:#888;font-style:italic;">Focus on recovery, light stretching, and hydration.</div>`}
  </div>`).join("") || ""}
</div>

<!-- Nutrition Plan -->
<div class="section page-break">
  <div class="section-title">Nutrition Plan</div>
  <div class="overview">${np?.overview || ""}</div>
  
  <div class="grid-2" style="margin-bottom:16px;">
    <div class="stat-box"><div class="stat-value">${np?.dailyCalorieTarget || 0}</div><div class="stat-label">Daily Calories</div></div>
    <div class="stat-box"><div class="stat-value">${np?.macroTargets?.protein || 0}g</div><div class="stat-label">Daily Protein</div></div>
  </div>

  ${np?.weeklyMealPlan?.slice(0, 3).map((day: any) => `
  <div class="sub-title">${day.day}</div>
  <div class="grid-2">
    <div class="meal-block">
      <div class="meal-label">Breakfast</div>
      <div class="meal-name">${day.breakfast?.name || ""}</div>
      <div class="macros"><span>${day.breakfast?.calories} kcal</span><span>P: ${day.breakfast?.protein}g</span><span>C: ${day.breakfast?.carbs}g</span></div>
    </div>
    <div class="meal-block">
      <div class="meal-label">Lunch</div>
      <div class="meal-name">${day.lunch?.name || ""}</div>
      <div class="macros"><span>${day.lunch?.calories} kcal</span><span>P: ${day.lunch?.protein}g</span><span>C: ${day.lunch?.carbs}g</span></div>
    </div>
  </div>
  <div class="meal-block">
    <div class="meal-label">Dinner</div>
    <div class="meal-name">${day.dinner?.name || ""}</div>
    <div class="macros"><span>${day.dinner?.calories} kcal</span><span>P: ${day.dinner?.protein}g</span><span>C: ${day.dinner?.carbs}g</span></div>
  </div>`).join("") || ""}

  ${np?.groceryList?.length ? `
  <div class="sub-title">Grocery List</div>
  <ul>${np.groceryList.map((item: string) => `<li>${item}</li>`).join("")}</ul>` : ""}
</div>

<!-- Mental Health Plan -->
<div class="section page-break">
  <div class="section-title">Mental Wellness Plan</div>
  <div class="overview">${mhp?.overview || ""}</div>
  
  <div class="sub-title">Daily Habits</div>
  ${mhp?.weeklyHabits?.map((h: any) => `
  <div class="habit-block">
    <strong>${h.day} — ${h.habit}</strong> <span style="font-size:9px;color:#888;">(${h.duration} min · ${h.type})</span>
    <div style="font-size:10px;color:#555;margin-top:4px;font-style:italic;">"${h.prompt}"</div>
  </div>`).join("") || ""}

  <div class="grid-2" style="margin-top:16px;">
    <div>
      <div class="sub-title">Stress Management</div>
      <ul>${mhp?.stressManagementTips?.map((t: string) => `<li>${t}</li>`).join("") || ""}</ul>
    </div>
    <div>
      <div class="sub-title">Sleep Hygiene</div>
      <ul>${mhp?.sleepHygieneProtocol?.map((p: string) => `<li>${p}</li>`).join("") || ""}</ul>
    </div>
  </div>

  <div class="sub-title">Daily Affirmations</div>
  ${mhp?.affirmations?.map((a: string) => `<div style="padding:8px 12px;margin-bottom:6px;border:1px solid #e5e5e5;border-radius:4px;font-style:italic;font-size:11px;color:#444;">"${a}"</div>`).join("") || ""}
</div>

</body>
</html>`;

      // Open in new window for printing/saving as PDF
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        setError("Please allow popups to export PDF");
        setGenerating(false);
        return;
      }
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        setDone(true);
        setGenerating(false);
      }, 500);
    } catch (err) {
      setError("Failed to generate PDF. Please try again.");
      setGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_30%,oklch(0.78_0.12_75/0.05)_0%,transparent_60%)] pointer-events-none" />

      {/* Header */}
      <div className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <Link href={`/dashboard/plan/${planId}`}>
            <button className="flex items-center gap-2 font-condensed text-xs tracking-wider uppercase text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back to Plan
            </button>
          </Link>
          <div className="font-display text-base tracking-widest">EXPORT PLAN</div>
          <div className="w-20" />
        </div>
      </div>

      <div className="container py-16 max-w-lg text-center relative z-10 space-y-8">
        <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto">
          <FileText className="w-9 h-9 text-primary" />
        </div>

        <div>
          <h1 className="font-display text-5xl text-chiaroscuro mb-3">EXPORT YOUR PLAN</h1>
          <p className="font-condensed text-muted-foreground tracking-wide">
            Download your complete Week {planData?.weekNumber} wellness plan as a PDF. Includes your full fitness routine, nutrition plan, meal details, and mental wellness habits.
          </p>
        </div>

        {/* Plan preview */}
        {planData && (
          <div className="card-glow rounded-lg p-6 text-left space-y-3">
            <div className="font-condensed text-xs tracking-[0.3em] uppercase text-primary mb-4">Plan Contents</div>
            {[
              { label: "Fitness Plan", detail: `${planData.fitnessPlan?.weeklySchedule?.filter((d: any) => !d.isRestDay).length || 0} workout days per week` },
              { label: "Nutrition Plan", detail: `${planData.nutritionPlan?.dailyCalorieTarget || 0} kcal/day · ${planData.nutritionPlan?.weeklyMealPlan?.length || 0} days of meals` },
              { label: "Mental Wellness", detail: `${planData.mentalHealthPlan?.weeklyHabits?.length || 0} daily habits` },
              { label: "Grocery List", detail: `${planData.nutritionPlan?.groceryList?.length || 0} items` },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                <div>
                  <div className="font-condensed text-sm font-bold text-foreground tracking-wide">{item.label}</div>
                  <div className="font-condensed text-xs text-muted-foreground tracking-wide">{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {done ? (
          <div className="space-y-4">
            <div className="card-void rounded-lg p-4 border border-primary/30">
              <p className="font-condensed text-sm text-primary tracking-wide">
                ✓ PDF export window opened. Use your browser's print dialog to save as PDF.
              </p>
            </div>
            <button
              onClick={() => { setDone(false); handleExport(); }}
              className="btn-outline-gold px-8 py-3 rounded-sm text-sm flex items-center gap-2 mx-auto"
            >
              <Download className="w-4 h-4" />
              Export Again
            </button>
          </div>
        ) : (
          <button
            onClick={handleExport}
            disabled={generating || !planData}
            className="btn-gold px-10 py-4 rounded-sm text-base flex items-center gap-3 mx-auto disabled:opacity-70"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Preparing PDF...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Download PDF
              </>
            )}
          </button>
        )}

        {error && (
          <p className="font-condensed text-sm text-destructive tracking-wide">{error}</p>
        )}

        <p className="font-condensed text-xs text-muted-foreground/50 tracking-wider">
          A print dialog will open. Select "Save as PDF" as the destination.
        </p>
      </div>
    </div>
  );
}
