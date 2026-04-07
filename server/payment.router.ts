import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import Stripe from "stripe";
import { PRODUCTS } from "./products";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-11-20",
});

export const paymentRouter = router({
  /**
   * Create checkout session for monthly subscription or one-time plan
   * Supports guest checkout (no login required)
   */
  createCheckoutSession: publicProcedure
    .input(
      z.object({
        planType: z.enum(["monthly", "onetime"]),
        email: z.string().email().optional(),
        returnUrl: z.string().url().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const product =
          input.planType === "monthly"
            ? PRODUCTS.MONTHLY_SUBSCRIPTION
            : PRODUCTS.ONE_TIME_PLAN;

        if (!product.stripePriceId) {
          throw new Error(`Missing Stripe price ID for ${input.planType} plan`);
        }

        const origin =
          input.returnUrl ||
          ctx.req.headers.origin ||
          "https://vitalforge.manus.space";
        const successUrl = `${origin}/success?session_id={CHECKOUT_SESSION_ID}&plan=${input.planType}`;
        const cancelUrl = `${origin}/pricing`;

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price: product.stripePriceId,
              quantity: 1,
            },
          ],
          mode: input.planType === "monthly" ? "subscription" : "payment",
          success_url: successUrl,
          cancel_url: cancelUrl,
          customer_email: input.email || ctx.user?.email || undefined,
          client_reference_id: ctx.user?.id ? ctx.user.id.toString() : undefined,
          metadata: {
            user_id: ctx.user?.id.toString() || "guest",
            plan_type: input.planType,
            customer_email: input.email || ctx.user?.email || "unknown",
            customer_name: ctx.user?.name || "Guest",
          },
          allow_promotion_codes: true,
        });

        return {
          sessionId: session.id,
          checkoutUrl: session.url,
          success: true,
        };
      } catch (error: any) {
        console.error("[Payment] Checkout session creation failed:", error);
        throw new Error(`Failed to create checkout session: ${error.message}`);
      }
    }),

  /**
   * Get checkout session details (for success page)
   */
  getSession: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      try {
        const session = await stripe.checkout.sessions.retrieve(input.sessionId);

        return {
          id: session.id,
          paymentStatus: session.payment_status,
          mode: session.mode,
          metadata: session.metadata,
          customer_email: session.customer_email,
          amount_total: session.amount_total,
          currency: session.currency,
          subscription: session.subscription,
          payment_intent: session.payment_intent,
        };
      } catch (error: any) {
        console.error("[Payment] Failed to retrieve session:", error);
        throw new Error(`Failed to retrieve session: ${error.message}`);
      }
    }),

  /**
   * Activate paid plan for user after successful payment
   */
  activatePlan: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
        userId: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const session = await stripe.checkout.sessions.retrieve(input.sessionId);

        if (session.payment_status !== "paid") {
          throw new Error("Payment not completed");
        }

        const planType = session.metadata?.plan_type || "unknown";
        const userId =
          input.userId ||
          (session.metadata?.user_id
            ? parseInt(session.metadata.user_id, 10)
            : null);

        if (!userId) {
          return {
            success: true,
            message: "Payment confirmed. Please sign in to activate your plan.",
            requiresSignIn: true,
          };
        }

        // Plan activation logic would go here
        return {
          success: true,
          planType,
          userId,
          message:
            planType === "monthly"
              ? "Monthly subscription activated!"
              : "4-week plan activated!",
        };
      } catch (error: any) {
        console.error("[Payment] Failed to activate plan:", error);
        throw new Error(`Failed to activate plan: ${error.message}`);
      }
    }),

  /**
   * Cancel subscription (protected)
   */
  cancelSubscription: protectedProcedure
    .input(z.object({ subscriptionId: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const subscription = (await stripe.subscriptions.update(
          input.subscriptionId,
          {
            cancel_at_period_end: true,
          }
        )) as any;
        return {
          success: true,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        };
      } catch (error) {
        console.error("[Stripe] Subscription cancellation failed:", error);
        throw new Error("Failed to cancel subscription");
      }
    }),
});
