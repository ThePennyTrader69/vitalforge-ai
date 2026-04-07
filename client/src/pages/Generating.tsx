import { trpc } from "@/lib/trpc";
import { Activity, Brain, Dumbbell, Loader2, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "wouter";

const GENERATION_STEPS = [
  { icon: Zap, label: "Analyzing your profile...", duration: 2000 },
  { icon: Dumbbell, label: "Crafting your fitness routine...", duration: 4000 },
  { icon: Activity, label: "Building your nutrition plan...", duration: 4000 },
  { icon: Brain, label: "Designing your mental wellness habits...", duration: 3000 },
  { icon: Zap, label: "Finalizing your 4-week plan...", duration: 2000 },
];

export default function Generating() {
  const params = useParams<{ planId: string }>();
  const planId = parseInt(params.planId || "0");
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const hasStarted = useRef(false);

  const generatePlan = (trpc as any).plan.generate.useMutation({
    onSuccess: () => {
      setProgress(100);
      setTimeout(() => navigate(`/dashboard/plan/${planId}`), 800);
    },
    onError: (err: any) => {
      setError(err.message || "Failed to generate plan. Please try again.");
    },
  });

  useEffect(() => {
    if (!planId || hasStarted.current) return;
    hasStarted.current = true;

    // Start generation
    generatePlan.mutate({ planId });

    // Animate steps
    let elapsed = 0;
    GENERATION_STEPS.forEach((step, i) => {
      setTimeout(() => {
        setCurrentStep(i);
        setProgress(Math.round(((i + 1) / GENERATION_STEPS.length) * 90));
      }, elapsed);
      elapsed += step.duration;
    });
  }, [planId]);

  const currentStepInfo = GENERATION_STEPS[Math.min(currentStep, GENERATION_STEPS.length - 1)];
  const StepIcon = currentStepInfo.icon;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_50%,oklch(0.78_0.12_75/0.07)_0%,transparent_60%)]" />
      {/* Light rays */}
      <div className="absolute top-0 right-0 w-1/2 h-full pointer-events-none opacity-40">
        <div className="absolute top-1/4 right-0 w-full h-px bg-gradient-to-l from-primary/30 to-transparent rotate-[-12deg] origin-right scale-x-150" />
        <div className="absolute top-1/2 right-0 w-full h-px bg-gradient-to-l from-primary/20 to-transparent rotate-[5deg] origin-right scale-x-150" />
      </div>

      <div className="relative z-10 text-center max-w-lg mx-auto px-6">
        {error ? (
          <div className="space-y-6">
            <div className="w-20 h-20 rounded-full bg-destructive/10 border border-destructive/30 flex items-center justify-center mx-auto">
              <Zap className="w-8 h-8 text-destructive" />
            </div>
            <h2 className="font-display text-3xl text-foreground">Generation Failed</h2>
            <p className="font-condensed text-muted-foreground tracking-wide">{error}</p>
            <button
              onClick={() => { setError(null); hasStarted.current = false; }}
              className="btn-gold px-8 py-3 rounded-sm text-sm"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Animated icon */}
            <div className="relative mx-auto w-28 h-28">
              <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
              <div className="absolute inset-2 rounded-full border border-primary/30 animate-pulse" />
              <div className="absolute inset-0 rounded-full bg-primary/10 border border-primary/40 flex items-center justify-center">
                <StepIcon className="w-10 h-10 text-primary animate-pulse" />
              </div>
              {/* Orbiting dots */}
              <div className="absolute inset-0 animate-spin" style={{ animationDuration: "3s" }}>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-2 h-2 rounded-full bg-primary/60" />
              </div>
              <div className="absolute inset-0 animate-spin" style={{ animationDuration: "5s", animationDirection: "reverse" }}>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1 w-1.5 h-1.5 rounded-full bg-primary/40" />
              </div>
            </div>

            <div>
              <h1 className="font-display text-5xl text-chiaroscuro mb-3">FORGING YOUR PLAN</h1>
              <p className="font-condensed text-muted-foreground tracking-widest uppercase text-sm">
                {currentStepInfo.label}
              </p>
            </div>

            {/* Progress bar */}
            <div className="space-y-2">
              <div className="h-1 bg-border/40 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-1000 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between font-condensed text-xs text-muted-foreground tracking-wider">
                <span>Analyzing</span>
                <span>{progress}%</span>
                <span>Complete</span>
              </div>
            </div>

            {/* Step indicators */}
            <div className="flex justify-center gap-3">
              {GENERATION_STEPS.map((step, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-all duration-500 ${
                    i <= currentStep ? "bg-primary" : "bg-border"
                  }`}
                />
              ))}
            </div>

            <p className="font-condensed text-xs text-muted-foreground tracking-wider">
              This usually takes 15–30 seconds. Please don't close this page.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
