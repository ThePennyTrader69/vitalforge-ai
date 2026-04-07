import { Link } from "wouter";
import { Zap } from "lucide-react";

export default function Privacy() {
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
        </div>
      </div>

      <div className="container max-w-3xl py-16 relative z-10">
        <div className="mb-12">
          <div className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-2">Legal</div>
          <h1 className="font-display text-4xl text-chiaroscuro">Privacy Policy</h1>
          <p className="font-condensed text-muted-foreground tracking-wide mt-2">Last updated: April 2026</p>
        </div>

        <div className="prose prose-invert max-w-none space-y-6">
          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">1. Introduction</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              VitalForge AI ("we," "us," "our," or "Company") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">2. Information We Collect</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed mb-3">We collect information you provide directly to us, such as:</p>
            <ul className="space-y-2 ml-4">
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Account information (name, email, password)</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Health and wellness data (age, weight, fitness level, dietary preferences)</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Payment information (processed securely through Stripe)</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Chat messages and feedback</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Device and usage information (IP address, browser type, pages visited)</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">3. How We Use Your Information</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed mb-3">We use the information we collect to:</p>
            <ul className="space-y-2 ml-4">
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Generate personalized wellness plans using AI</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Provide and improve our services</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Process payments and manage subscriptions</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Send notifications and updates</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Analyze usage patterns and improve user experience</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">4. Data Security</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. All payment information is processed through Stripe, which maintains PCI DSS compliance.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">5. Third-Party Services</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed mb-3">We use third-party services including:</p>
            <ul className="space-y-2 ml-4">
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Stripe for payment processing</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• OpenAI for AI plan generation</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Analytics services for usage tracking</li>
            </ul>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed mt-3">
              These services have their own privacy policies, and we encourage you to review them.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">6. Your Rights</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed mb-3">You have the right to:</p>
            <ul className="space-y-2 ml-4">
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Access your personal information</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Correct inaccurate data</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Request deletion of your data</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Opt-out of marketing communications</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">7. Contact Us</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              If you have questions about this Privacy Policy, please contact us at support@vitalforge.ai.
            </p>
          </section>

          <div className="pt-8 border-t border-border/40 mt-12">
            <p className="font-condensed text-xs text-muted-foreground tracking-wider">
              <Link href="/terms">
                <span className="text-primary hover:text-primary/80 cursor-pointer">Terms of Service</span>
              </Link>
              {" "} | {" "}
              <Link href="/pricing">
                <span className="text-primary hover:text-primary/80 cursor-pointer">Pricing</span>
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
