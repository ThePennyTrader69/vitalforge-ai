import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Check, Zap } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const PRICING_TIERS = [
  {
    id: "free",
    name: "Free",
    description: "Get started with VitalForge",
    price: "$0",
    pricePerMonth: null,
    period: "Forever free",
    features: [
      "1-week starter plan",
      "AI-generated fitness routine",
      "Basic nutrition guidelines",
      "Mental wellness tips",
      "PDF export",
      "Basic chat support",
    ],
    cta: "Start Free",
    ctaVariant: "outline" as const,
    highlighted: false,
  },
  {
    id: "monthly",
    name: "Pro Monthly",
    description: "For serious wellness enthusiasts",
    price: "$19",
    pricePerMonth: "$19/month",
    period: "Billed monthly",
    features: [
      "Unlimited wellness plans",
      "Weekly plan adjustments",
      "Advanced fitness tracking",
      "Personalized meal planning",
      "Priority AI coaching",
      "Unlimited chat support",
      "Weekly milestone notifications",
      "Plan history & analytics",
    ],
    cta: "Subscribe Now",
    ctaVariant: "gold" as const,
    highlighted: true,
  },
  {
    id: "onetime",
    name: "4-Week Plan",
    description: "Complete plan for one-time purchase",
    price: "$49",
    pricePerMonth: null,
    period: "One-time payment",
    features: [
      "4-week comprehensive plan",
      "Daily fitness routines",
      "Complete meal prep guide",
      "Mental wellness program",
      "2 plan adjustments included",
      "Email support",
      "PDF export",
      "30-day access",
    ],
    cta: "Get Plan",
    ctaVariant: "outline" as const,
    highlighted: false,
  },
];

const TESTIMONIALS = [
  {
    name: "Sarah Chen",
    role: "Fitness Enthusiast",
    content: "VitalForge AI created a plan that actually fits my lifestyle. The weekly adjustments keep me on track without feeling rigid.",
    avatar: "SC",
  },
  {
    name: "Marcus Johnson",
    role: "Busy Professional",
    content: "I've tried many apps, but the AI coaching here is genuinely helpful. It feels like having a personal trainer in my pocket.",
    avatar: "MJ",
  },
  {
    name: "Elena Rodriguez",
    role: "Wellness Coach",
    content: "My clients love how VitalForge combines fitness, nutrition, and mental health. It's holistic and actually works.",
    avatar: "ER",
  },
];

export default function Pricing() {
  const { user, isAuthenticated } = useAuth();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const createCheckout = (trpc as any).payments.createCheckout.useMutation();

  const handleCheckout = async (tierId: string): Promise<void> => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    if (tierId === "free") {
      // Free tier - just navigate to dashboard
      window.location.href = "/dashboard";
      return;
    }

    setLoadingTier(tierId);
    try {
      const result = await createCheckout.mutateAsync({ tierId });
      if (result.checkoutUrl) {
        toast.success("Redirecting to checkout...");
        window.open(result.checkoutUrl, "_blank");
      }
    } catch (error) {
      toast.error("Failed to create checkout session. Please try again.");
      console.error(error);
    } finally {
      setLoadingTier(null);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_40%_40%_at_80%_20%,oklch(0.78_0.12_75/0.04)_0%,transparent_60%)] pointer-events-none" />

      {/* Header */}
      <div className="border-b border-border/40 bg-background/90 backdrop-blur-md sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-7 h-7 rounded-sm bg-primary/10 border border-primary/30 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-primary" fill="currentColor" />
              </div>
              <span className="font-display text-base tracking-widest text-foreground">VITALFORGE</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <button className="btn-gold px-6 py-2 rounded-sm text-sm">Dashboard</button>
              </Link>
            ) : (
              <a href={getLoginUrl()} onClick={(e) => { e.preventDefault(); window.location.href = getLoginUrl(); }}>
                <button className="btn-outline-gold px-6 py-2 rounded-sm text-sm">Sign In</button>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="container py-16 max-w-6xl relative z-10">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-3">Simple, Transparent Pricing</div>
          <h1 className="font-display text-5xl text-chiaroscuro mb-4">Choose Your Path</h1>
          <p className="font-condensed text-muted-foreground tracking-wide max-w-2xl mx-auto">
            Start free and upgrade anytime. All plans include AI-powered personalization and our award-winning coaching interface.
          </p>
        </div>

        {/* Medical Disclaimer */}
        <div className="mb-12 p-4 rounded-lg border border-destructive/30 bg-destructive/5">
          <div className="font-condensed text-xs tracking-[0.2em] uppercase text-destructive mb-2">⚠️ Important Disclaimer</div>
          <p className="font-condensed text-xs text-muted-foreground tracking-wide">
            VitalForge AI provides personalized wellness plans based on your data. These plans are <strong>NOT medical advice</strong> and should not replace professional medical consultation. Please consult your doctor before starting any new fitness, nutrition, or wellness program, especially if you have existing health conditions. AI-generated recommendations are tools to support your wellness journey, not substitutes for professional healthcare.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-lg transition-all ${
                tier.highlighted
                  ? "card-glow scale-105 md:scale-110"
                  : "card-void hover:border-primary/40"
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-3 py-1 rounded-full font-condensed text-xs tracking-widest uppercase">
                  Most Popular
                </div>
              )}

              <div className="p-6">
                {/* Header */}
                <div className="mb-6">
                  <h3 className="font-display text-2xl text-foreground mb-1">{tier.name}</h3>
                  <p className="font-condensed text-xs text-muted-foreground tracking-wide">{tier.description}</p>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <div className="font-display text-4xl text-chiaroscuro">{tier.price}</div>
                  <div className="font-condensed text-xs text-muted-foreground tracking-wider mt-1">{tier.period}</div>
                </div>

                {/* CTA */}
                <button
                  onClick={() => handleCheckout(tier.id)}
                  disabled={loadingTier === tier.id}
                  className={`w-full py-3 rounded-sm font-condensed text-sm font-bold tracking-wider uppercase transition-all mb-6 ${
                    tier.ctaVariant === "gold"
                      ? "btn-gold"
                      : "btn-outline-gold"
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {loadingTier === tier.id ? "Processing..." : tier.cta}
                </button>

                {/* Features */}
                <div className="space-y-3">
                  {tier.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <span className="font-condensed text-xs text-muted-foreground/80 tracking-wide">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Testimonials */}
        <div className="mb-16">
          <div className="text-center mb-10">
            <div className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-2">What Users Say</div>
            <h2 className="font-display text-3xl text-foreground">Trusted by Wellness Warriors</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((testimonial, idx) => (
              <div key={idx} className="card-void rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
                    <span className="font-condensed text-xs font-bold text-primary">{testimonial.avatar}</span>
                  </div>
                  <div>
                    <div className="font-condensed text-sm font-bold text-foreground tracking-wide">{testimonial.name}</div>
                    <div className="font-condensed text-xs text-muted-foreground tracking-wider">{testimonial.role}</div>
                  </div>
                </div>
                <p className="font-condensed text-xs text-muted-foreground/80 tracking-wide leading-relaxed">"{testimonial.content}"</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl text-foreground">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "Can I switch plans anytime?",
                a: "Yes! You can upgrade or downgrade your subscription at any time. Changes take effect at your next billing cycle.",
              },
              {
                q: "Is there a free trial?",
                a: "Yes, start with our Free plan to experience VitalForge AI. Upgrade to Pro Monthly or get a 4-Week Plan whenever you're ready.",
              },
              {
                q: "What payment methods do you accept?",
                a: "We accept all major credit and debit cards through Stripe. All payments are secure and encrypted.",
              },
              {
                q: "Can I cancel my subscription?",
                a: "Absolutely. Cancel anytime from your account settings. You'll retain access until the end of your billing period.",
              },
            ].map((faq, idx) => (
              <div key={idx} className="card-void rounded-lg p-4">
                <div className="font-condensed text-sm font-bold text-foreground tracking-wide mb-2">{faq.q}</div>
                <p className="font-condensed text-xs text-muted-foreground/80 tracking-wide">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <p className="font-condensed text-muted-foreground tracking-wide mb-6">Ready to transform your wellness?</p>
          <button
            onClick={() => handleCheckout("free")}
            className="btn-gold px-10 py-4 rounded-sm text-base font-condensed font-bold tracking-wider uppercase"
          >
            Start Your Free Plan
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border/40 mt-20 py-8 bg-background/50">
        <div className="container text-center">
          <p className="font-condensed text-xs text-muted-foreground tracking-wider">
            © 2026 VitalForge AI. All rights reserved. |{" "}
            <Link href="/privacy">
              <span className="text-primary hover:text-primary/80 cursor-pointer">Privacy</span>
            </Link>{" "}
            |{" "}
            <Link href="/terms">
              <span className="text-primary hover:text-primary/80 cursor-pointer">Terms</span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
