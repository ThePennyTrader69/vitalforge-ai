import { Link } from "wouter";
import { Zap } from "lucide-react";

export default function Terms() {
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
          <h1 className="font-display text-4xl text-chiaroscuro">Terms of Service</h1>
          <p className="font-condensed text-muted-foreground tracking-wide mt-2">Last updated: April 2026</p>
        </div>

        <div className="prose prose-invert max-w-none space-y-6">
          <section className="p-4 rounded-lg border border-destructive/30 bg-destructive/5">
            <h2 className="font-condensed text-sm font-bold text-destructive tracking-[0.2em] uppercase mb-2">⚠️ MEDICAL DISCLAIMER</h2>
            <p className="font-condensed text-xs text-muted-foreground/80 tracking-wide leading-relaxed">
              VitalForge AI provides AI-generated wellness plans based on your personal information. <strong>These plans are NOT medical advice</strong> and do not replace professional medical consultation. Always consult your healthcare provider before starting any new fitness, nutrition, or wellness program, especially if you have existing health conditions, are pregnant, or are taking medications. VitalForge AI is not responsible for any adverse effects resulting from use of our service without proper medical guidance.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">1. Acceptance of Terms</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              By accessing and using VitalForge AI, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">2. Use License</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed mb-3">Permission is granted to temporarily download one copy of the materials (information or software) on VitalForge AI for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:</p>
            <ul className="space-y-2 ml-4">
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Modify or copy the materials</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Use the materials for any commercial purpose or for any public display</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Attempt to decompile or reverse engineer any software</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Remove any copyright or other proprietary notations</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Transfer the materials to another person or "mirror" the materials on any other server</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">3. Disclaimer</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              The materials on VitalForge AI are provided on an 'as is' basis. VitalForge AI makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">4. Limitations</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              In no event shall VitalForge AI or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on VitalForge AI, even if VitalForge AI or an authorized representative has been notified orally or in writing of the possibility of such damage.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">5. Accuracy of Materials</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              The materials appearing on VitalForge AI could include technical, typographical, or photographic errors. VitalForge AI does not warrant that any of the materials on its website are accurate, complete, or current. VitalForge AI may make changes to the materials contained on its website at any time without notice.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">6. Links</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              VitalForge AI has not reviewed all of the sites linked to its website and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by VitalForge AI of the site. Use of any such linked website is at the user's own risk.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">7. Modifications</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              VitalForge AI may revise these terms of service for its website at any time without notice. By using this website, you are agreeing to be bound by the then current version of these terms of service.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">8. Governing Law</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed">
              These terms and conditions are governed by and construed in accordance with the laws of the United States, and you irrevocably submit to the exclusive jurisdiction of the courts in that location.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-foreground mb-3">9. User Responsibilities</h2>
            <p className="font-condensed text-sm text-muted-foreground/80 tracking-wide leading-relaxed mb-3">You agree to:</p>
            <ul className="space-y-2 ml-4">
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Provide accurate and complete information during registration</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Maintain the confidentiality of your account credentials</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Use the service in compliance with all applicable laws</li>
              <li className="font-condensed text-sm text-muted-foreground/80 tracking-wide">• Consult healthcare professionals before implementing any wellness plan</li>
            </ul>
          </section>

          <div className="pt-8 border-t border-border/40 mt-12">
            <p className="font-condensed text-xs text-muted-foreground tracking-wider">
              <Link href="/privacy">
                <span className="text-primary hover:text-primary/80 cursor-pointer">Privacy Policy</span>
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
