import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from "https://esm.sh/stripe@17.7.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const TIERS = new Set(["healthcare", "education", "empowerment"]);
const TIER_LABELS: Record<string, string> = {
  healthcare: "Healthcare Support",
  education: "Education Sponsorship",
  empowerment: "Women Empowerment",
};

const MIN_AMOUNT = 1;
const MAX_AMOUNT = 50000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const productId = Deno.env.get("STRIPE_PRODUCT_ID");
    const siteUrl = (Deno.env.get("SITE_URL") || "https://jpmfoundation.com").replace(/\/$/, "");

    if (!stripeKey) {
      return json({ error: "Stripe is not configured" }, 500);
    }
    if (!productId) {
      return json({ error: "Stripe product is not configured" }, 500);
    }

    const body = await req.json();
    const donorName = String(body.donor_name ?? "").trim();
    const donorEmail = String(body.donor_email ?? "").trim();
    const tier = String(body.tier ?? "").trim();
    const message = String(body.message ?? "").trim();
    const frequency = String(body.frequency ?? "one_time").trim();
    const amount = Number(body.amount);

    if (!donorName) return json({ error: "Donor name is required" }, 400);
    if (!donorEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)) {
      return json({ error: "Valid donor email is required" }, 400);
    }
    if (!TIERS.has(tier)) return json({ error: "Invalid donation tier" }, 400);
    if (!Number.isFinite(amount) || amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
      return json({ error: `Amount must be between $${MIN_AMOUNT} and $${MAX_AMOUNT}` }, 400);
    }
    if (frequency !== "one_time" && frequency !== "monthly") {
      return json({ error: "Frequency must be one_time or monthly" }, 400);
    }

    const unitAmount = Math.round(amount * 100);
    if (unitAmount < 100) {
      return json({ error: "Minimum donation is $1.00" }, 400);
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: "2024-11-20.acacia",
      httpClient: Stripe.createFetchHttpClient(),
    });

    const tierLabel = TIER_LABELS[tier];
    const isMonthly = frequency === "monthly";

    const metadata = {
      donor_name: donorName.slice(0, 500),
      donor_email: donorEmail.slice(0, 320),
      tier,
      message: message.slice(0, 500),
      amount: String(amount),
      frequency,
      source: "jpm_foundation_web",
    };

    const invoiceFooter =
      "Thank you for supporting J PHEOBE MUZEI FOUNDATION INTERNATIONAL. Questions: info.jpmf@gmail.com";

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: isMonthly ? "subscription" : "payment",
      customer_email: donorEmail,
      customer_creation: "always",
      client_reference_id: donorEmail.slice(0, 200),
      success_url: `${siteUrl}/donate/?donation=success`,
      cancel_url: `${siteUrl}/donate/?donation=canceled`,
      metadata,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: unitAmount,
            product: productId,
            ...(isMonthly ? { recurring: { interval: "month" as const } } : {}),
          },
        },
      ],
      custom_text: {
        submit: {
          message: isMonthly
            ? `Thank you for a monthly gift supporting ${tierLabel}. You will receive invoices and renewal reminders by email.`
            : `Thank you for supporting ${tierLabel}. You will receive a receipt and invoice by email.`,
        },
      },
    };

    if (!isMonthly) {
      sessionParams.submit_type = "donate";
      // Stripe charge receipt email
      sessionParams.payment_intent_data = {
        receipt_email: donorEmail,
        description: `Donation — ${tierLabel}`,
        metadata,
      };
      // Stripe invoice PDF + email for one-time donations
      sessionParams.invoice_creation = {
        enabled: true,
        invoice_data: {
          description: `Donation — ${tierLabel}`,
          footer: invoiceFooter,
          metadata,
          rendering_options: {
            amount_tax_display: "exclude_tax",
          },
        },
      };
    } else {
      sessionParams.subscription_data = {
        metadata,
        description: `Monthly donation — ${tierLabel}`,
      };
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    if (!session.url) {
      return json({ error: "Failed to create checkout session" }, 500);
    }

    return json({ url: session.url, session_id: session.id });
  } catch (error) {
    console.error("create-donation-checkout error:", error);
    const message = error instanceof Error ? error.message : "Checkout creation failed";
    return json({ error: message }, 500);
  }
});

function json(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
