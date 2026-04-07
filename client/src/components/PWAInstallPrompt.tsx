import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Check if it's iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(isIOSDevice);

    // Handle beforeinstallprompt event (Android)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Show iOS prompt after 10 seconds if not dismissed
    if (isIOSDevice) {
      const timer = setTimeout(() => {
        const dismissed = localStorage.getItem("pwa-ios-dismissed");
        if (!dismissed) {
          setShowPrompt(true);
        }
      }, 10000);
      return () => clearTimeout(timer);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setDeferredPrompt(null);
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    if (isIOS) {
      localStorage.setItem("pwa-ios-dismissed", "true");
    }
  };

  if (!showPrompt) return null;

  if (isIOS) {
    return (
      <div className="fixed bottom-4 left-4 right-4 md:bottom-6 md:left-6 md:right-auto md:max-w-sm z-50 animate-fade-up">
        <div className="card-glow rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-sm bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
              <Download className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-condensed text-sm font-bold text-foreground tracking-wide">Add to Home Screen</div>
              <p className="font-condensed text-xs text-muted-foreground/80 tracking-wide mt-1">
                Tap the share button, then "Add to Home Screen" to access VitalForge anytime.
              </p>
              <button
                onClick={handleDismiss}
                className="font-condensed text-xs text-primary hover:text-primary/80 tracking-wider mt-3 uppercase font-bold"
              >
                Got it
              </button>
            </div>
            <button
              onClick={handleDismiss}
              className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 md:bottom-6 md:left-6 md:right-auto md:max-w-sm z-50 animate-fade-up">
      <div className="card-glow rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-sm bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
            <Download className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-condensed text-sm font-bold text-foreground tracking-wide">Install VitalForge</div>
            <p className="font-condensed text-xs text-muted-foreground/80 tracking-wide mt-1">
              Get instant access to your wellness plans on any device.
            </p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleInstall}
                className="btn-gold px-4 py-1.5 rounded-sm text-xs font-condensed font-bold tracking-wider uppercase"
              >
                Install
              </button>
              <button
                onClick={handleDismiss}
                className="font-condensed text-xs text-muted-foreground hover:text-foreground tracking-wider uppercase font-bold"
              >
                Not Now
              </button>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
