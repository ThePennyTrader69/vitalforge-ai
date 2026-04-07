import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Success() {
  const [, params] = useRoute("/success");
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [planType, setPlanType] = useState<string>("");

  const sessionId = new URLSearchParams(window.location.search).get("session_id") || "";
  const plan = new URLSearchParams(window.location.search).get("plan") || "";

  // Get session details
  const { data: sessionData, isLoading: sessionLoading } =
    trpc.payments.getSession.useQuery(
      { sessionId },
      { enabled: !!sessionId }
    );

  // Activate plan mutation
  const activatePlanMutation = trpc.payments.activatePlan.useMutation();

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      return;
    }

    const activatePayment = async () => {
      try {
        if (!sessionData) return;

        if (sessionData.paymentStatus !== "paid") {
          setStatus("error");
          toast.error("Payment was not completed");
          return;
        }

        setPlanType(plan || sessionData.metadata?.plan_type || "unknown");

        // Activate the plan
        const result = await activatePlanMutation.mutateAsync({
          sessionId,
          userId: user?.id,
        });

        if (result.success) {
          setStatus("success");
          toast.success(result.message);

          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            navigate("/dashboard");
          }, 2000);
        } else {
          setStatus("error");
          toast.error("Failed to activate plan");
        }
      } catch (error: any) {
        console.error("Activation error:", error);
        setStatus("error");
        toast.error(error.message || "Failed to activate plan");
      }
    };

    if (sessionData && !sessionLoading) {
      activatePayment();
    }
  }, [sessionData, sessionLoading, sessionId, user, plan, navigate, activatePlanMutation]);

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 text-center border-border/40 bg-card/50 backdrop-blur">
        {status === "loading" && (
          <div className="space-y-4">
            <Loader2 className="w-12 h-12 mx-auto animate-spin text-primary" />
            <h1 className="font-display text-2xl">Processing Payment</h1>
            <p className="text-muted-foreground">
              Please wait while we activate your plan...
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-4">
            <CheckCircle2 className="w-12 h-12 mx-auto text-green-500" />
            <h1 className="font-display text-2xl">Payment Successful!</h1>
            <div className="space-y-2 text-left">
              <p className="text-muted-foreground">
                <strong>Plan:</strong>{" "}
                {planType === "monthly"
                  ? "VitalForge Monthly ($19/month)"
                  : "VitalForge 4-Week Plan ($49)"}
              </p>
              {sessionData && (
                <>
                  <p className="text-muted-foreground">
                    <strong>Amount:</strong> $
                    {((sessionData.amount_total || 0) / 100).toFixed(2)}{" "}
                    {sessionData.currency?.toUpperCase()}
                  </p>
                  <p className="text-muted-foreground">
                    <strong>Email:</strong> {sessionData.customer_email}
                  </p>
                </>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Redirecting to your dashboard...
            </p>
            <Button
              onClick={() => navigate("/dashboard")}
              className="w-full btn-gold"
            >
              Go to Dashboard
            </Button>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-4">
            <AlertCircle className="w-12 h-12 mx-auto text-red-500" />
            <h1 className="font-display text-2xl">Payment Issue</h1>
            <p className="text-muted-foreground">
              There was a problem processing your payment. Please contact support
              or try again.
            </p>
            <div className="flex gap-3">
              <Button
                onClick={() => navigate("/pricing")}
                variant="outline"
                className="flex-1"
              >
                Back to Pricing
              </Button>
              <Button
                onClick={() => navigate("/")}
                className="flex-1 btn-gold"
              >
                Home
              </Button>
            </div>
          </div>
        )}

        {/* Medical Disclaimer */}
        <div className="mt-6 pt-6 border-t border-border/40">
          <p className="text-xs text-muted-foreground">
            ⚠️ VitalForge AI provides general wellness guidance only. It is NOT a
            substitute for professional medical advice. Always consult your doctor
            before beginning any exercise or diet program.
          </p>
        </div>
      </Card>
    </div>
  );
}
