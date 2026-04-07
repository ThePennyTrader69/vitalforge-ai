import { useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { motion, type Transition } from "framer-motion";
import {
  Activity,
  Apple,
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronRight,
  Dumbbell,
  FileText,
  MessageCircle,
  Mic,
  RefreshCw,
  Shield,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { Link } from "wouter";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] } as Transition,
  }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    // Set page title (30-60 characters for SEO)
    document.title = "VitalForge AI - Personalized AI Wellness Coach";
    
    // Set meta keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.setAttribute('name', 'keywords');
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute('content', 'AI wellness coach, personalized fitness plans, nutrition guidance, mental health, AI-powered health coaching, wellness app, fitness tracking, nutrition planning, mental wellness');
    
    // Set meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', 'Get personalized fitness, nutrition, and mental health plans powered by AI. Complete your 5-minute intake form and receive a customized 4-week wellness plan tailored to your goals.');
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* ── Navigation ─────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-border/40 backdrop-blur-md bg-background/80">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <div className="w-8 h-8 rounded-sm flex items-center justify-center bg-primary">
            <Zap className="w-4 h-4 text-primary-foreground" fill="currentColor" />
          </div>
          <span className="font-display text-xl text-foreground tracking-widest">VITALFORGE</span>
          <span className="font-condensed text-xs text-primary tracking-[0.3em] uppercase mt-0.5">AI</span>
        </Link>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="font-condensed text-sm tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">Features</a>
          <a href="#how-it-works" className="font-condensed text-sm tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">How It Works</a>
          <a href="#pricing" className="font-condensed text-sm tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link href="/dashboard">
              <button className="btn-gold px-5 py-2 rounded-sm text-sm">
                My Dashboard
              </button>
            </Link>
          ) : (
            <>
              <a href={getLoginUrl()} className="btn-outline-gold px-4 py-2 rounded-sm text-sm">
                Sign In
              </a>
              <a href={getLoginUrl()} className="btn-gold px-5 py-2 rounded-sm text-sm">
                Start Free
              </a>
            </>
          )}
        </div>
      </nav>

      {/* ── Hero Section ───────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        {/* Background atmospheric layers */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_40%,oklch(0.78_0.12_75/0.06)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_40%_at_75%_35%,oklch(0.88_0.14_80/0.04)_0%,transparent_50%)]" />
        {/* Light rays from right */}
        <div className="absolute top-0 right-0 w-1/2 h-full pointer-events-none">
          <div className="absolute top-1/4 right-0 w-full h-px bg-gradient-to-l from-primary/20 to-transparent rotate-[-12deg] origin-right scale-x-150" />
          <div className="absolute top-1/3 right-0 w-full h-px bg-gradient-to-l from-primary/15 to-transparent rotate-[-8deg] origin-right scale-x-150" />
          <div className="absolute top-2/5 right-0 w-full h-px bg-gradient-to-l from-primary/10 to-transparent rotate-[-4deg] origin-right scale-x-150" />
          <div className="absolute top-1/2 right-0 w-full h-px bg-gradient-to-l from-primary/20 to-transparent rotate-[2deg] origin-right scale-x-150" />
          <div className="absolute top-3/5 right-0 w-full h-px bg-gradient-to-l from-primary/12 to-transparent rotate-[6deg] origin-right scale-x-150" />
        </div>
        {/* Lens flare */}
        <div className="absolute top-1/3 right-1/4 w-32 h-32 rounded-full bg-primary/5 blur-3xl animate-lens-flare pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-4 h-4 rounded-full bg-primary/40 blur-sm animate-lens-flare pointer-events-none" />

        <div className="container relative z-10">
          <div className="max-w-4xl">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="space-y-6"
            >
              <motion.div variants={fadeUp} custom={0}>
                <span className="inline-flex items-center gap-2 font-condensed text-xs tracking-[0.3em] uppercase text-primary border border-primary/30 px-4 py-1.5 rounded-full bg-primary/5">
                  <Sparkles className="w-3 h-3" />
                  AI-Powered Personal Wellness Coach
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                custom={1}
                className="font-display text-[clamp(4rem,12vw,10rem)] leading-[0.9] tracking-wide"
              >
                <span className="text-chiaroscuro block">FORGE</span>
                <span className="text-chiaroscuro block">YOUR</span>
                <span className="text-chiaroscuro block">BEST</span>
                <span className="text-primary glow-gold block">SELF.</span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                custom={2}
                className="font-condensed text-xl text-muted-foreground max-w-xl leading-relaxed tracking-wide"
              >
                Your personal AI coach that turns your real data into a custom
                fitness + nutrition + mindset plan.{" "}
                <span className="text-foreground/80">No guesswork. No generic apps.</span>
              </motion.p>

              {/* Free Plan Button + Paid Options */}
<motion.div variants={fadeUp} custom={3} className="flex flex-wrap gap-4 pt-2">
  {isAuthenticated ? (
    <Link href="/intake">
      <button className="btn-gold px-8 py-4 rounded-sm text-base flex items-center gap-2">
        Build My Plan <ArrowRight className="w-4 h-4" />
      </button>
    </Link>
  ) : (
    <a href={getLoginUrl()}>
      <button className="btn-gold px-8 py-4 rounded-sm text-base flex items-center gap-2">
        Start Free – 5 Min Setup <ArrowRight className="w-4 h-4" />
      </button>
    </a>
  )}
</motion.div>

{/* Paid Upgrade Options */}
<div className="mt-12 pt-10 border-t border-border">
  <h3 className="text-2xl font-bold mb-3 text-center sm:text-left">
    Ready for the Full Experience?
  </h3>
  <p className="text-muted-foreground mb-8 text-center sm:text-left max-w-md">
    Unlock unlimited plans, weekly auto-adjustments, and priority AI coaching.
  </p>

  <div className="flex flex-col sm:flex-row gap-4">
    {/* $49 One-Time */}
    <a 
      href="https://buy.stripe.com/3cIaEQ9kj6NC7iM25BaAw00" 
      target="_blank"
      className="btn-gold px-8 py-4 rounded-sm text-base flex items-center justify-center gap-2 font-bold hover:bg-[#a38f38] transition-all flex-1"
    >
      Get 4-Week Plan — $49 one-time
    </a>

    {/* $19 Monthly - Most Popular */}
    <a 
      href="https://buy.stripe.com/eVq7sE6874Fubz29y3aAw01" 
      target="_blank"
      className="btn-gold px-8 py-4 rounded-sm text-base flex items-center justify-center gap-2 font-bold hover:bg-[#a38f38] transition-all flex-1 relative"
    >
      Subscribe Monthly — $19/month
      <span className="absolute -top-2 -right-3 bg-red-600 text-white text-xs px-3 py-1 rounded-full font-medium">
        Most Popular
      </span>
    </a>
  </div>

  <p className="text-xs text-muted-foreground mt-8 text-center">
    ⚠️ Not medical advice. Always consult your doctor before starting any new 
    fitness, nutrition, or mental wellness program.
  </p>
</div>

  <p className="text-xs text-muted-foreground mt-8 text-center">
    ⚠️ Not medical advice. Always consult your doctor before starting any new 
    fitness, nutrition, or mental wellness program.
  </p>
</div>

              <motion.div variants={fadeUp} custom={4} className="flex items-center gap-6 pt-4">
                <div className="flex -space-x-2">
                  {["A", "B", "C", "D"].map((l, i) => (
                    <div
                      key={l}
                      className="w-8 h-8 rounded-full border-2 border-background flex items-center justify-center font-condensed text-xs font-bold"
                      style={{
                        background: `oklch(${0.3 + i * 0.05} 0.02 ${260 + i * 20})`,
                        color: "oklch(0.78 0.12 75)",
                      }}
                    >
                      {l}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3 h-3 text-primary fill-primary" />
                    ))}
                  </div>
                  <p className="font-condensed text-xs text-muted-foreground tracking-wider">
                    Trusted by 2,400+ wellness seekers
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
      </section>

      {/* ── Stats Bar ──────────────────────────────────────────── */}
      <section className="border-y border-border/40 bg-card/40 backdrop-blur-sm">
        <div className="container py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "4-Week", label: "Personalized Plan" },
              { value: "3-in-1", label: "Fitness + Nutrition + Mind" },
              { value: "< 5 Min", label: "Setup Time" },
              { value: "Weekly", label: "Auto-Adjustments" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-3xl text-primary">{stat.value}</div>
                <div className="font-condensed text-xs tracking-widest uppercase text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ───────────────────────────────────── */}
      <section id="features" className="py-32 relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_30%_50%,oklch(0.78_0.12_75/0.04)_0%,transparent_60%)]" />
        <div className="container relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="text-center mb-20"
          >
            <motion.p variants={fadeUp} className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-4">
              The Triple Plan System
            </motion.p>
            <motion.h2 variants={fadeUp} className="font-display text-[clamp(3rem,7vw,6rem)] text-chiaroscuro leading-tight">
              THREE PILLARS.<br />ONE TRANSFORMATION.
            </motion.h2>
            <motion.p variants={fadeUp} className="font-condensed text-lg text-muted-foreground max-w-2xl mx-auto mt-4 tracking-wide">
              VitalForge AI generates a hyper-personalized plan across every dimension of your health — simultaneously.
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Dumbbell,
                color: "oklch(0.78 0.12 75)",
                title: "FITNESS ROUTINE",
                subtitle: "4-Week Progressive Training",
                description:
                  "Personalized workout schedule (3–4 days/week, 30–45 min) with warm-up, main lifts, form cues, sets/reps, progression rules, and rest days. Matches your exact equipment.",
                features: ["Progressive overload built-in", "Home, gym, or bodyweight", "Form cues for every exercise", "Injury-aware modifications"],
              },
              {
                icon: Apple,
                color: "oklch(0.7 0.14 150)",
                title: "NUTRITION PLAN",
                subtitle: "7-Day Rotating Meal System",
                description:
                  "Daily calorie/macro targets with a full 7-day rotating meal plan, grocery list, and simple recipes. Adapts to keto, high-protein, vegetarian, and more.",
                features: ["Custom macro targets", "7-day meal rotation", "Grocery list included", "Keto, vegan, high-protein options"],
              },
              {
                icon: Brain,
                color: "oklch(0.72 0.13 300)",
                title: "MENTAL WELLNESS",
                subtitle: "Daily Mindfulness Habits",
                description:
                  "Daily 2-minute habits — journal prompts, breathing exercises, mood tracking — tied directly to your fitness goals. Weekly reset check-ins keep you on track.",
                features: ["Daily 2-min habits", "Stress management protocol", "Sleep hygiene guide", "Weekly mindset reset"],
              },
            ].map((pillar, i) => (
              <motion.div
                key={pillar.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={fadeUp}
                custom={i}
                className="card-glow rounded-lg p-8 group hover:border-primary/40 transition-all duration-300"
              >
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center mb-6"
                  style={{ background: `${pillar.color}20`, border: `1px solid ${pillar.color}40` }}
                >
                  <pillar.icon className="w-6 h-6" style={{ color: pillar.color }} />
                </div>
                <div className="font-condensed text-xs tracking-[0.3em] uppercase mb-1" style={{ color: pillar.color }}>
                  {pillar.subtitle}
                </div>
                <h3 className="font-display text-2xl text-foreground mb-3">{pillar.title}</h3>
                <p className="font-condensed text-sm text-muted-foreground leading-relaxed mb-6 tracking-wide">
                  {pillar.description}
                </p>
                <ul className="space-y-2">
                  {pillar.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 font-condensed text-sm text-foreground/70">
                      <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: pillar.color }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────── */}
      <section id="how-it-works" className="py-32 relative bg-card/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_70%_50%,oklch(0.78_0.12_75/0.03)_0%,transparent_60%)]" />
        <div className="container relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="text-center mb-20"
          >
            <motion.p variants={fadeUp} className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-4">
              Simple Process
            </motion.p>
            <motion.h2 variants={fadeUp} className="font-display text-[clamp(3rem,7vw,5rem)] text-chiaroscuro leading-tight">
              FROM ZERO TO PLAN<br />IN 5 MINUTES.
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

            {[
              { step: "01", icon: Mic, title: "Smart Intake", desc: "Answer 5 minutes of questions — or use voice input. We capture your goals, fitness level, diet, sleep, and stress." },
              { step: "02", icon: Sparkles, title: "AI Generates", desc: "Our AI crafts a hyper-personalized triple plan across fitness, nutrition, and mental wellness — simultaneously." },
              { step: "03", icon: Activity, title: "Track & Adjust", desc: "Each week, share quick feedback. The AI regenerates your next week's plan based on your actual progress." },
              { step: "04", icon: MessageCircle, title: "Chat Coach", desc: "Ask anything anytime — swap exercises, tweak meals, or get motivation. Your AI coach is always on." },
            ].map((step, i) => (
              <motion.div
                key={step.step}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className="relative text-center"
              >
                <div className="w-24 h-24 rounded-full mx-auto mb-6 flex flex-col items-center justify-center card-glow relative z-10">
                  <step.icon className="w-6 h-6 text-primary mb-1" />
                  <span className="font-display text-xs text-primary/60">{step.step}</span>
                </div>
                <h4 className="font-condensed text-lg font-bold text-foreground tracking-wider uppercase mb-2">{step.title}</h4>
                <p className="font-condensed text-sm text-muted-foreground leading-relaxed tracking-wide">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature Highlights Grid ────────────────────────────── */}
      <section className="py-32 relative">
        <div className="container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="text-center mb-20"
          >
            <motion.p variants={fadeUp} className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-4">
              Everything You Need
            </motion.p>
            <motion.h2 variants={fadeUp} className="font-display text-[clamp(3rem,7vw,5rem)] text-chiaroscuro leading-tight">
              BUILT FOR REAL<br />RESULTS.
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: Mic, title: "Voice Input", desc: "Speak your answers instead of typing. Voice-to-text makes the intake form effortless." },
              { icon: FileText, title: "PDF Export", desc: "Download your complete wellness plan as a beautifully formatted PDF — printable and shareable." },
              { icon: RefreshCw, title: "Weekly Auto-Adjust", desc: "Report your progress in 60 seconds. The AI regenerates next week's plan around your real results." },
              { icon: MessageCircle, title: "AI Chat Coach", desc: "Ask anything — swap exercises, get recipe swaps, or just need motivation. Available 24/7." },
              { icon: Shield, title: "Privacy First", desc: "Your health data is yours. We never sell it. Delete anytime. HIPAA-conscious design." },
              { icon: Zap, title: "Instant Generation", desc: "No waiting. Your complete triple plan is generated in under 30 seconds after intake." },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i % 3}
                className="card-void rounded-lg p-6 flex gap-4 hover:border-primary/20 transition-all duration-300 group"
              >
                <div className="w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0 bg-primary/10 border border-primary/20 group-hover:bg-primary/15 transition-colors">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-condensed text-base font-bold text-foreground tracking-wider uppercase mb-1">{feature.title}</h4>
                  <p className="font-condensed text-sm text-muted-foreground leading-relaxed tracking-wide">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ────────────────────────────────────────────── */}
      <section id="pricing" className="py-32 relative bg-card/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_50%,oklch(0.78_0.12_75/0.04)_0%,transparent_60%)]" />
        <div className="container relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.p variants={fadeUp} className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-4">Pricing</motion.p>
            <motion.h2 variants={fadeUp} className="font-display text-[clamp(3rem,7vw,5rem)] text-chiaroscuro leading-tight">
              INVEST IN<br />YOUR HEALTH.
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {[
              {
                name: "ONE-TIME CYCLE",
                price: "$49",
                period: "4-week plan",
                highlight: false,
                features: [
                  "Complete 4-week triple plan",
                  "PDF export",
                  "1 weekly auto-adjust",
                  "AI chat (30 messages)",
                  "Email support",
                ],
              },
              {
                name: "MONTHLY COACH",
                price: "$19",
                period: "per month",
                highlight: true,
                features: [
                  "Unlimited plan cycles",
                  "Unlimited PDF exports",
                  "Weekly auto-adjustments",
                  "Unlimited AI chat",
                  "Progress tracking",
                  "Priority support",
                ],
              },
            ].map((plan) => (
              <motion.div
                key={plan.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className={`rounded-lg p-8 ${plan.highlight ? "card-glow border-primary/40" : "card-void"}`}
              >
                {plan.highlight && (
                  <div className="font-condensed text-xs tracking-[0.3em] uppercase text-primary mb-4">
                    ★ Most Popular
                  </div>
                )}
                <div className="font-condensed text-sm tracking-[0.2em] uppercase text-muted-foreground mb-2">{plan.name}</div>
                <div className="flex items-end gap-2 mb-1">
                  <span className="font-display text-5xl text-foreground">{plan.price}</span>
                  <span className="font-condensed text-sm text-muted-foreground mb-2">/{plan.period}</span>
                </div>
                <div className="divider-gold my-6" />
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 font-condensed text-sm text-foreground/80">
                      <ChevronRight className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <a href={getLoginUrl()}>
                  <button className={`w-full py-3 rounded-sm text-sm ${plan.highlight ? "btn-gold" : "btn-outline-gold"}`}>
                    Get Started
                  </button>
                </a>
              </motion.div>
            ))}
          </div>

          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center font-condensed text-xs text-muted-foreground mt-8 tracking-wider"
          >
            Beta users: First 50 signups get free access in exchange for a testimonial.
          </motion.p>
        </div>
      </section>

      {/* ── CTA Section ────────────────────────────────────────── */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_60%_50%,oklch(0.78_0.12_75/0.08)_0%,transparent_60%)]" />
        {/* Decorative rays */}
        <div className="absolute top-0 right-0 w-1/2 h-full pointer-events-none opacity-50">
          <div className="absolute top-1/4 right-0 w-full h-px bg-gradient-to-l from-primary/30 to-transparent rotate-[-10deg] origin-right scale-x-150" />
          <div className="absolute top-1/2 right-0 w-full h-px bg-gradient-to-l from-primary/20 to-transparent rotate-[5deg] origin-right scale-x-150" />
        </div>
        <div className="container relative z-10 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.p variants={fadeUp} className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-6">
              Start Today
            </motion.p>
            <motion.h2 variants={fadeUp} className="font-display text-[clamp(4rem,10vw,8rem)] text-chiaroscuro leading-[0.9] mb-8">
              YOUR JOURNEY<br />STARTS NOW.
            </motion.h2>
            <motion.p variants={fadeUp} className="font-condensed text-xl text-muted-foreground max-w-xl mx-auto mb-10 tracking-wide">
              5 minutes of input. A lifetime of results. No guesswork — just your personalized path to a stronger, healthier you.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center">
              <a href={getLoginUrl()}>
                <button className="btn-gold px-10 py-5 rounded-sm text-lg flex items-center gap-3">
                  Build My Free Plan <ArrowRight className="w-5 h-5" />
                </button>
              </a>
            </motion.div>
            <motion.p variants={fadeUp} className="font-condensed text-xs text-muted-foreground mt-6 tracking-wider">
              Not medical advice. Consult your doctor before starting any new fitness or nutrition program.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className="border-t border-border/40 py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-sm flex items-center justify-center bg-primary">
                <Zap className="w-3 h-3 text-primary-foreground" fill="currentColor" />
              </div>
              <span className="font-display text-base tracking-widest text-foreground">VITALFORGE AI</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="font-condensed text-xs tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/terms" className="font-condensed text-xs tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">Terms</Link>
              <a href="#features" className="font-condensed text-xs tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">Features</a>
            </div>
            <p className="font-condensed text-xs text-muted-foreground tracking-wider">
              © 2026 VitalForge AI. Not medical advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
