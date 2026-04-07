import express, { Request, Response } from "express";
import Stripe from "stripe";
import { getDb } from "./db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-11-20",
});

export function setupStripeWebhook(app: express.Application) {
  // CRITICAL: Register BEFORE express.json() to access raw body
  app.post(
    "/api/stripe/webhook",
    express.raw({ type: "application/json" }),
    async (req: Request, res: Response) => {
      const sig = req.headers["stripe-signature"] as string;

      if (!sig) {
        console.log("[Webhook] Missing signature");
        return res.status(400).json({ error: "Missing signature" });
      }

      let event: Stripe.Event;

      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          process.env.STRIPE_WEBHOOK_SECRET || ""
        );
      } catch (error: any) {
        console.error("[Webhook] Signature verification failed:", error.message);
        return res.status(400).json({ error: "Webhook signature verification failed" });
      }

      // Handle test events
      if (event.id.startsWith("evt_test_")) {
        console.log("[Webhook] Test event detected:", event.type);
        return res.json({ verified: true });
      }

      console.log("[Webhook] Processing event:", event.type, event.id);

      try {
        switch (event.type) {
          case "checkout.session.completed": {
            await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
            break;
          }
          case "payment_intent.succeeded": {
            await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
            break;
          }
          case "customer.subscription.created": {
            await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
            break;
          }
          case "customer.subscription.updated": {
            await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
            break;
          }
          case "customer.subscription.deleted": {
            await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
            break;
          }
          case "invoice.paid": {
            await handleInvoicePaid(event.data.object as Stripe.Invoice);
            break;
          }
          default:
            console.log("[Webhook] Unhandled event type:", event.type);
        }

        res.json({ received: true });
      } catch (error: any) {
        console.error("[Webhook] Error processing event:", error);
        res.status(500).json({ error: "Webhook processing failed" });
      }
    }
  );
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  console.log("[Webhook] Checkout completed:", {
    sessionId: session.id,
    paymentStatus: session.payment_status,
    mode: session.mode,
    metadata: session.metadata,
  });

  if (session.payment_status !== "paid") {
    console.log("[Webhook] Payment not completed, skipping");
    return;
  }

  const userId = session.metadata?.user_id
    ? parseInt(session.metadata.user_id, 10)
    : null;
  const planType = session.metadata?.plan_type;

  if (!userId || !planType) {
    console.log("[Webhook] Missing user_id or plan_type in metadata");
    return;
  }

  // In a real implementation, update user's subscription in database
  console.log("[Webhook] Plan activated:", { userId, planType });
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  console.log("[Webhook] Payment intent succeeded:", {
    paymentIntentId: paymentIntent.id,
    amount: paymentIntent.amount,
    metadata: paymentIntent.metadata,
  });
}

async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  console.log("[Webhook] Subscription created:", {
    subscriptionId: subscription.id,
    status: subscription.status,
    metadata: subscription.metadata,
  });

  // In a real implementation, save subscription to database
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log("[Webhook] Subscription updated:", {
    subscriptionId: subscription.id,
    status: subscription.status,
  });
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log("[Webhook] Subscription deleted:", {
    subscriptionId: subscription.id,
  });

  // In a real implementation, mark subscription as cancelled in database
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  console.log("[Webhook] Invoice paid:", {
    invoiceId: invoice.id,
    amount: invoice.amount_paid,
    customerId: invoice.customer,
  });
}
