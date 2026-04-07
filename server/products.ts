/**
 * VitalForge AI Stripe Products & Prices
 * Centralized product definitions for consistent pricing across the app
 */

export const PRODUCTS = {
  MONTHLY_SUBSCRIPTION: {
    name: "VitalForge Monthly Plan",
    description: "Unlimited wellness plans + weekly adjustments",
    priceInCents: 1900, // $19.00
    interval: "month" as const,
    stripeProductId: process.env.STRIPE_MONTHLY_PRICE_ID || "",
    stripePriceId: process.env.STRIPE_MONTHLY_PRICE_ID || "",
  },
  ONE_TIME_PLAN: {
    name: "VitalForge 4-Week Plan",
    description: "Complete 4-week personalized wellness plan",
    priceInCents: 4900, // $49.00
    interval: "one_time" as const,
    stripeProductId: process.env.STRIPE_ONETIME_PRICE_ID || "",
    stripePriceId: process.env.STRIPE_ONETIME_PRICE_ID || "",
  },
  FREE_PLAN: {
    name: "VitalForge Free",
    description: "1-week starter plan",
    priceInCents: 0,
    interval: "free" as const,
  },
};

export const PRICING_TIERS = [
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
    stripePriceId: process.env.STRIPE_MONTHLY_PRICE_ID || "",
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
    stripePriceId: process.env.STRIPE_ONETIME_PRICE_ID || "",
  },
];

export const TESTIMONIALS = [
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
