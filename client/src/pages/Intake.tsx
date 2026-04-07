import { trpc } from "@/lib/trpc";
import {
  Activity,
  AlertTriangle,
  Apple,
  ArrowLeft,
  ArrowRight,
  Brain,
  Check,
  Dumbbell,
  Loader2,
  Mic,
  MicOff,
  User,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";

// ─── Types ───────────────────────────────────────────────────────────
interface IntakeData {
  // Step 1: Personal
  name: string;
  age: string;
  weight: string;
  height: string;
  gender: string;
  // Step 2: Goals
  primaryGoal: string;
  secondaryGoals: string[];
  targetWeight: string;
  timelineWeeks: string;
  // Step 3: Fitness
  fitnessLevel: string;
  currentRoutine: string;
  equipment: string[];
  workoutDaysPerWeek: string;
  sessionDurationMinutes: string;
  hasInjuries: boolean;
  injuries: string;
  // Step 4: Diet
  dietaryPreferences: string[];
  foodAllergies: string;
  mealsPerDay: string;
  waterIntakeLiters: string;
  // Step 5: Mental Health
  stressLevel: string;
  sleepHoursPerNight: string;
  mentalHealthGoals: string[];
  currentMindfulnessPractice: string;
  // Step 6: Schedule
  availableTimeSlots: string[];
  weeklySchedule: Record<string, string>;
}

const INITIAL_DATA: IntakeData = {
  name: "", age: "", weight: "", height: "", gender: "",
  primaryGoal: "", secondaryGoals: [], targetWeight: "", timelineWeeks: "",
  fitnessLevel: "", currentRoutine: "", equipment: [], workoutDaysPerWeek: "3",
  sessionDurationMinutes: "45", hasInjuries: false, injuries: "",
  dietaryPreferences: [], foodAllergies: "", mealsPerDay: "3", waterIntakeLiters: "2",
  stressLevel: "5", sleepHoursPerNight: "7", mentalHealthGoals: [], currentMindfulnessPractice: "",
  availableTimeSlots: [], weeklySchedule: {},
};

const STEPS = [
  { id: 1, title: "Personal Info", icon: User, color: "oklch(0.78 0.12 75)" },
  { id: 2, title: "Your Goals", icon: Zap, color: "oklch(0.78 0.12 75)" },
  { id: 3, title: "Fitness Level", icon: Dumbbell, color: "oklch(0.7 0.14 150)" },
  { id: 4, title: "Diet & Nutrition", icon: Apple, color: "oklch(0.72 0.13 300)" },
  { id: 5, title: "Mental Wellness", icon: Brain, color: "oklch(0.65 0.15 200)" },
  { id: 6, title: "Your Schedule", icon: Activity, color: "oklch(0.68 0.16 30)" },
];

// ─── Voice Input Hook ─────────────────────────────────────────────────
function useVoiceInput(onTranscript: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      setIsSupported(true);
      const recognition = new SR() as any;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onTranscript(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, [onTranscript]);

  const toggle = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  return { isListening, isSupported, toggle };
}

// ─── Sub-components ───────────────────────────────────────────────────
function VoiceButton({ onTranscript, field }: { onTranscript: (text: string) => void; field: string }) {
  const { isListening, isSupported, toggle } = useVoiceInput(onTranscript);
  if (!isSupported) return null;
  return (
    <button
      type="button"
      onClick={toggle}
      title={isListening ? "Stop recording" : `Speak your ${field}`}
      className={`p-2 rounded-md transition-all ${
        isListening
          ? "bg-red-500/20 border border-red-500/50 text-red-400 animate-pulse"
          : "bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20"
      }`}
    >
      {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
    </button>
  );
}

function ToggleChip({
  label, selected, onClick, color,
}: { label: string; selected: boolean; onClick: () => void; color?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-sm font-condensed text-sm tracking-wider uppercase transition-all ${
        selected
          ? "bg-primary/20 border border-primary/60 text-primary"
          : "bg-secondary/50 border border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function RangeInput({
  label, value, min, max, step = 1, unit, onChange,
}: { label: string; value: string; min: number; max: number; step?: number; unit: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="flex justify-between mb-2">
        <label className="font-condensed text-sm tracking-wider uppercase text-muted-foreground">{label}</label>
        <span className="font-condensed text-sm text-primary font-bold">{value} {unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full accent-primary"
      />
      <div className="flex justify-between mt-1">
        <span className="font-condensed text-xs text-muted-foreground">{min} {unit}</span>
        <span className="font-condensed text-xs text-muted-foreground">{max} {unit}</span>
      </div>
    </div>
  );
}

function TextInput({
  label, value, onChange, placeholder, type = "text", voiceField,
}: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; voiceField?: string }) {
  return (
    <div>
      <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-2">{label}</label>
      <div className="flex gap-2">
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-4 py-3 rounded-sm bg-secondary/50 border border-border text-foreground font-condensed text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
        />
        {voiceField && <VoiceButton onTranscript={onChange} field={voiceField} />}
      </div>
    </div>
  );
}

// ─── Step Components ──────────────────────────────────────────────────
function Step1Personal({ data, update }: { data: IntakeData; update: (k: keyof IntakeData, v: any) => void }) {
  return (
    <div className="space-y-6">
      <TextInput label="Your Name" value={data.name} onChange={(v) => update("name", v)} placeholder="e.g. Alex Johnson" voiceField="name" />
      <div className="grid grid-cols-2 gap-4">
        <TextInput label="Age" value={data.age} onChange={(v) => update("age", v)} placeholder="e.g. 32" type="number" />
        <div>
          <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-2">Gender</label>
          <div className="flex gap-2 flex-wrap">
            {["Male", "Female", "Non-binary", "Prefer not to say"].map((g) => (
              <ToggleChip key={g} label={g} selected={data.gender === g} onClick={() => update("gender", g)} />
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <TextInput label="Weight (lbs)" value={data.weight} onChange={(v) => update("weight", v)} placeholder="e.g. 185" type="number" />
        <TextInput label="Height (inches)" value={data.height} onChange={(v) => update("height", v)} placeholder="e.g. 70 inches" type="number" />
      </div>
    </div>
  );
}

function Step2Goals({ data, update }: { data: IntakeData; update: (k: keyof IntakeData, v: any) => void }) {
  const goals = ["Lose weight", "Build muscle", "Improve endurance", "Reduce stress", "Better sleep", "Increase energy", "Improve flexibility", "General health"];
  const timelines = ["4 weeks", "8 weeks", "12 weeks", "6 months"];

  const toggleSecondary = (g: string) => {
    const current = data.secondaryGoals;
    update("secondaryGoals", current.includes(g) ? current.filter((x) => x !== g) : [...current, g]);
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-3">Primary Goal</label>
        <div className="flex flex-wrap gap-2">
          {goals.map((g) => (
            <ToggleChip key={g} label={g} selected={data.primaryGoal === g} onClick={() => update("primaryGoal", g)} />
          ))}
        </div>
      </div>
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-3">Secondary Goals (pick any)</label>
        <div className="flex flex-wrap gap-2">
          {goals.filter((g) => g !== data.primaryGoal).map((g) => (
            <ToggleChip key={g} label={g} selected={data.secondaryGoals.includes(g)} onClick={() => toggleSecondary(g)} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <TextInput label="Target Weight (lbs, optional)" value={data.targetWeight} onChange={(v) => update("targetWeight", v)} placeholder="e.g. 170" type="number" />
        <div>
          <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-3">Timeline</label>
          <div className="flex flex-wrap gap-2">
            {timelines.map((t) => (
              <ToggleChip key={t} label={t} selected={data.timelineWeeks === t} onClick={() => update("timelineWeeks", t)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Step3Fitness({ data, update }: { data: IntakeData; update: (k: keyof IntakeData, v: any) => void }) {
  const equipmentOptions = ["Barbell", "Dumbbells", "Pull-up bar", "Resistance bands", "Kettlebells", "Cable machine", "Treadmill", "Bodyweight only", "Full gym access"];

  const toggleEquipment = (e: string) => {
    const current = data.equipment;
    update("equipment", current.includes(e) ? current.filter((x) => x !== e) : [...current, e]);
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-3">Current Fitness Level</label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: "beginner", label: "Beginner", desc: "0–6 months" },
            { value: "intermediate", label: "Intermediate", desc: "6 mo – 2 yrs" },
            { value: "advanced", label: "Advanced", desc: "2+ years" },
          ].map((level) => (
            <button
              key={level.value}
              type="button"
              onClick={() => update("fitnessLevel", level.value)}
              className={`p-4 rounded-sm border text-left transition-all ${
                data.fitnessLevel === level.value
                  ? "border-primary/60 bg-primary/10"
                  : "border-border bg-secondary/30 hover:border-primary/30"
              }`}
            >
              <div className="font-condensed text-sm font-bold tracking-wider uppercase text-foreground">{level.label}</div>
              <div className="font-condensed text-xs text-muted-foreground mt-1">{level.desc}</div>
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-3">Available Equipment</label>
        <div className="flex flex-wrap gap-2">
          {equipmentOptions.map((e) => (
            <ToggleChip key={e} label={e} selected={data.equipment.includes(e)} onClick={() => toggleEquipment(e)} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <RangeInput label="Workout Days / Week" value={data.workoutDaysPerWeek} min={2} max={6} unit="days" onChange={(v) => update("workoutDaysPerWeek", v)} />
        <RangeInput label="Session Duration" value={data.sessionDurationMinutes} min={20} max={90} step={5} unit="min" onChange={(v) => update("sessionDurationMinutes", v)} />
      </div>
      <div>
        <div className="flex items-center gap-3 mb-3">
          <button
            type="button"
            onClick={() => update("hasInjuries", !data.hasInjuries)}
            className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
              data.hasInjuries ? "bg-primary border-primary" : "border-border"
            }`}
          >
            {data.hasInjuries && <Check className="w-3 h-3 text-primary-foreground" />}
          </button>
          <label className="font-condensed text-sm tracking-wider uppercase text-muted-foreground cursor-pointer" onClick={() => update("hasInjuries", !data.hasInjuries)}>
            I have injuries or physical limitations
          </label>
        </div>
        {data.hasInjuries && (
          <div>
            <div className="flex items-start gap-2 p-3 rounded-sm bg-yellow-500/10 border border-yellow-500/30 mb-3">
              <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
              <p className="font-condensed text-xs text-yellow-400 tracking-wide">
                Please consult your doctor before starting any new fitness program. Our AI will generate a modified plan, but professional medical advice is essential.
              </p>
            </div>
            <TextInput
              label="Describe your injuries/limitations"
              value={data.injuries}
              onChange={(v) => update("injuries", v)}
              placeholder="e.g. Lower back pain, left knee surgery 2023..."
              voiceField="injuries"
            />
          </div>
        )}
      </div>
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-2">Current Routine (optional)</label>
        <div className="flex gap-2">
          <textarea
            value={data.currentRoutine}
            onChange={(e) => update("currentRoutine", e.target.value)}
            placeholder="Describe what you currently do for exercise, if anything..."
            rows={3}
            className="flex-1 px-4 py-3 rounded-sm bg-secondary/50 border border-border text-foreground font-condensed text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all resize-none"
          />
          <VoiceButton onTranscript={(v) => update("currentRoutine", v)} field="current routine" />
        </div>
      </div>
    </div>
  );
}

function Step4Diet({ data, update }: { data: IntakeData; update: (k: keyof IntakeData, v: any) => void }) {
  const dietOptions = ["Standard", "High-protein", "Keto", "Low-carb", "Vegetarian", "Vegan", "Paleo", "Mediterranean", "Intermittent fasting", "Dairy-free", "Gluten-free"];

  const toggleDiet = (d: string) => {
    const current = data.dietaryPreferences;
    update("dietaryPreferences", current.includes(d) ? current.filter((x) => x !== d) : [...current, d]);
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-3">Dietary Preferences</label>
        <div className="flex flex-wrap gap-2">
          {dietOptions.map((d) => (
            <ToggleChip key={d} label={d} selected={data.dietaryPreferences.includes(d)} onClick={() => toggleDiet(d)} />
          ))}
        </div>
      </div>
      <TextInput
        label="Food Allergies / Intolerances"
        value={data.foodAllergies}
        onChange={(v) => update("foodAllergies", v)}
        placeholder="e.g. Peanuts, shellfish, lactose..."
        voiceField="allergies"
      />
      <div className="grid grid-cols-2 gap-4">
        <RangeInput label="Meals Per Day" value={data.mealsPerDay} min={2} max={6} unit="meals" onChange={(v) => update("mealsPerDay", v)} />
        <RangeInput label="Daily Water Intake" value={data.waterIntakeLiters} min={1} max={5} unit="liters" onChange={(v) => update("waterIntakeLiters", v)} />
      </div>
    </div>
  );
}

function Step5Mental({ data, update }: { data: IntakeData; update: (k: keyof IntakeData, v: any) => void }) {
  const mentalGoals = ["Reduce anxiety", "Improve focus", "Better sleep quality", "Build resilience", "Increase mindfulness", "Manage work stress", "Boost confidence", "Emotional regulation"];

  const toggleGoal = (g: string) => {
    const current = data.mentalHealthGoals;
    update("mentalHealthGoals", current.includes(g) ? current.filter((x) => x !== g) : [...current, g]);
  };

  return (
    <div className="space-y-6">
      <RangeInput label="Current Stress Level" value={data.stressLevel} min={1} max={10} unit="/ 10" onChange={(v) => update("stressLevel", v)} />
      <RangeInput label="Average Sleep Per Night" value={data.sleepHoursPerNight} min={4} max={10} unit="hrs" onChange={(v) => update("sleepHoursPerNight", v)} />
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-3">Mental Health Goals</label>
        <div className="flex flex-wrap gap-2">
          {mentalGoals.map((g) => (
            <ToggleChip key={g} label={g} selected={data.mentalHealthGoals.includes(g)} onClick={() => toggleGoal(g)} />
          ))}
        </div>
      </div>
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-2">Current Mindfulness Practice (optional)</label>
        <div className="flex gap-2">
          <textarea
            value={data.currentMindfulnessPractice}
            onChange={(e) => update("currentMindfulnessPractice", e.target.value)}
            placeholder="e.g. I meditate occasionally, journal sometimes, or nothing yet..."
            rows={3}
            className="flex-1 px-4 py-3 rounded-sm bg-secondary/50 border border-border text-foreground font-condensed text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all resize-none"
          />
          <VoiceButton onTranscript={(v) => update("currentMindfulnessPractice", v)} field="mindfulness practice" />
        </div>
      </div>
    </div>
  );
}

function Step6Schedule({ data, update }: { data: IntakeData; update: (k: keyof IntakeData, v: any) => void }) {
  const timeSlots = ["Early morning (5–7am)", "Morning (7–9am)", "Midday (11am–1pm)", "Afternoon (3–5pm)", "Evening (6–8pm)", "Night (8–10pm)"];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const toggleSlot = (s: string) => {
    const current = data.availableTimeSlots;
    update("availableTimeSlots", current.includes(s) ? current.filter((x) => x !== s) : [...current, s]);
  };

  const setDayActivity = (day: string, activity: string) => {
    update("weeklySchedule", { ...data.weeklySchedule, [day]: activity });
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-3">Preferred Workout Times</label>
        <div className="flex flex-wrap gap-2">
          {timeSlots.map((s) => (
            <ToggleChip key={s} label={s} selected={data.availableTimeSlots.includes(s)} onClick={() => toggleSlot(s)} />
          ))}
        </div>
      </div>
      <div>
        <label className="block font-condensed text-sm tracking-wider uppercase text-muted-foreground mb-3">Weekly Schedule (mark busy days)</label>
        <div className="grid grid-cols-7 gap-2">
          {days.map((day) => (
            <div key={day} className="text-center">
              <div className="font-condensed text-xs text-muted-foreground mb-2 tracking-wider">{day}</div>
              <button
                type="button"
                onClick={() =>
                  setDayActivity(day, data.weeklySchedule[day] === "busy" ? "free" : "busy")
                }
                className={`w-full py-2 rounded-sm font-condensed text-xs transition-all ${
                  data.weeklySchedule[day] === "busy"
                    ? "bg-red-500/20 border border-red-500/40 text-red-400"
                    : "bg-primary/10 border border-primary/20 text-primary"
                }`}
              >
                {data.weeklySchedule[day] === "busy" ? "Busy" : "Free"}
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="p-4 rounded-sm bg-primary/5 border border-primary/20">
        <div className="flex items-start gap-3">
          <Zap className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-condensed text-sm font-bold text-foreground tracking-wider uppercase mb-1">Ready to Generate Your Plan</p>
            <p className="font-condensed text-xs text-muted-foreground tracking-wide">
              Once you submit, our AI will generate your personalized 4-week fitness, nutrition, and mental wellness plan in under 30 seconds.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Intake Page ─────────────────────────────────────────────────
export default function Intake() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<IntakeData>(INITIAL_DATA);
  const [errors, setErrors] = useState<string[]>([]);

  const submitIntake = (trpc as any).intake.submit.useMutation({
    onSuccess: (result: { planId: number }) => {
      navigate(`/generating/${result.planId}`);
    },
    onError: (err: { message: string }) => {
      setErrors([err.message]);
    },
  });

  const update = (key: keyof IntakeData, value: any) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setErrors([]);
  };

  const validateStep = (): boolean => {
    const errs: string[] = [];
    if (currentStep === 1) {
      if (!data.name.trim()) errs.push("Please enter your name.");
      if (!data.age || parseInt(data.age) < 13 || parseInt(data.age) > 100) errs.push("Please enter a valid age (13–100).");
      if (!data.weight || parseInt(data.weight) < 50) errs.push("Please enter a valid weight.");
      if (!data.height || parseInt(data.height) < 36) errs.push("Please enter a valid height.");
      if (!data.gender) errs.push("Please select your gender.");
    }
    if (currentStep === 2) {
      if (!data.primaryGoal) errs.push("Please select your primary goal.");
    }
    if (currentStep === 3) {
      if (!data.fitnessLevel) errs.push("Please select your fitness level.");
      if (data.equipment.length === 0) errs.push("Please select at least one equipment option.");
    }
    if (currentStep === 4) {
      if (data.dietaryPreferences.length === 0) errs.push("Please select at least one dietary preference.");
    }
    setErrors(errs);
    return errs.length === 0;
  };

  const next = () => {
    if (!validateStep()) return;
    if (currentStep < 6) setCurrentStep((s) => s + 1);
  };

  const prev = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
    setErrors([]);
  };

  const submit = () => {
    if (!validateStep()) return;
    submitIntake.mutate(data);
  };

  const progress = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  const stepComponents = [
    <Step1Personal data={data} update={update} />,
    <Step2Goals data={data} update={update} />,
    <Step3Fitness data={data} update={update} />,
    <Step4Diet data={data} update={update} />,
    <Step5Mental data={data} update={update} />,
    <Step6Schedule data={data} update={update} />,
  ];

  const currentStepInfo = STEPS[currentStep - 1];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_60%_60%_at_70%_30%,oklch(0.78_0.12_75/0.05)_0%,transparent_60%)] pointer-events-none" />

      {/* Header */}
      <div className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2 no-underline">
            <div className="w-7 h-7 rounded-sm flex items-center justify-center bg-primary">
              <Zap className="w-3.5 h-3.5 text-primary-foreground" fill="currentColor" />
            </div>
            <span className="font-display text-lg tracking-widest text-foreground">VITALFORGE AI</span>
          </a>
          <div className="font-condensed text-xs tracking-widest uppercase text-muted-foreground">
            Step {currentStep} of {STEPS.length}
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-0.5 bg-border/40">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="container py-12 max-w-3xl">
        {/* Step indicators */}
        <div className="flex items-center justify-center gap-2 mb-12 overflow-x-auto pb-2">
          {STEPS.map((step, i) => {
            const status = i + 1 < currentStep ? "completed" : i + 1 === currentStep ? "active" : "pending";
            return (
              <div key={step.id} className="flex items-center gap-2 flex-shrink-0">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  status === "active" ? "step-active" : status === "completed" ? "step-completed" : "step-pending"
                }`}>
                  {status === "completed" ? <Check className="w-4 h-4" /> : <step.icon className="w-4 h-4" />}
                </div>
                <span className={`font-condensed text-xs tracking-wider uppercase hidden sm:block ${
                  status === "active" ? "text-primary" : status === "completed" ? "text-primary/60" : "text-muted-foreground/50"
                }`}>
                  {step.title}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={`w-6 h-px mx-1 ${i + 1 < currentStep ? "bg-primary/40" : "bg-border/40"}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Step content */}
        <div className="card-glow rounded-lg p-8 mb-6">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ background: `${currentStepInfo.color}20`, border: `1px solid ${currentStepInfo.color}40` }}
              >
                <currentStepInfo.icon className="w-5 h-5" style={{ color: currentStepInfo.color }} />
              </div>
              <div>
                <div className="font-condensed text-xs tracking-[0.3em] uppercase text-muted-foreground">
                  Step {currentStep} of {STEPS.length}
                </div>
                <h2 className="font-display text-2xl text-foreground">{currentStepInfo.title.toUpperCase()}</h2>
              </div>
            </div>
            <div className="divider-gold mt-4" />
          </div>

          {stepComponents[currentStep - 1]}

          {/* Errors */}
          {errors.length > 0 && (
            <div className="mt-6 p-4 rounded-sm bg-destructive/10 border border-destructive/30">
              {errors.map((e) => (
                <p key={e} className="font-condensed text-sm text-destructive tracking-wide flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                  {e}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={prev}
            disabled={currentStep === 1}
            className="btn-outline-gold px-6 py-3 rounded-sm text-sm flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          {currentStep < 6 ? (
            <button
              type="button"
              onClick={next}
              className="btn-gold px-8 py-3 rounded-sm text-sm flex items-center gap-2"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitIntake.isPending}
              className="btn-gold px-8 py-3 rounded-sm text-sm flex items-center gap-2 disabled:opacity-70"
            >
              {submitIntake.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Generate My Plan
                </>
              )}
            </button>
          )}
        </div>

        <p className="text-center font-condensed text-xs text-muted-foreground mt-6 tracking-wider">
          Not medical advice. Consult your doctor before starting any new fitness or nutrition program.
        </p>
      </div>
    </div>
  );
}
