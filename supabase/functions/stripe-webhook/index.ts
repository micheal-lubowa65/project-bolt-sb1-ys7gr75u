import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from "https://esm.sh/stripe@17.7.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const cryptoProvider = Stripe.createSubtleCryptoProvider();

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || Deno.env.get("SB_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!stripeKey || !webhookSecret || !supabaseUrl || !serviceRoleKey) {
    console.error("Missing Stripe/Supabase webhook configuration");
    return new Response("Server misconfigured", { status: 500 });
  }

  const stripe = new Stripe(stripeKey, {
    apiVersion: "2024-11-20.acacia",
    httpClient: Stripe.createFetchHttpClient(),
  });

  const signature = req.headers.get("Stripe-Signature");
  if (!signature) {
    return new Response("Missing signature", { status: 400 });
  }

  const body = await req.text();
  let event: Stripe.Event;

  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      webhookSecret,
      undefined,
      cryptoProvider,
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return new Response("Invalid signature", { status: 400 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.payment_status === "paid") {
          await fulfillCheckoutSession(supabase, stripe, session);
        }
        break;
      }
      case "checkout.session.async_payment_failed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await markFailed(supabase, session);
        break;
      }
      case "invoice.finalized": {
        const invoice = event.data.object as Stripe.Invoice;
        await attachInvoiceDocuments(supabase, invoice);
        await logEmailEvent(supabase, {
          event_type: "invoice_finalized",
          stripe_invoice_id: invoice.id,
          recipient_email: invoice.customer_email,
          detail: invoice.hosted_invoice_url || invoice.invoice_pdf || null,
        });
        break;
      }
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        await fulfillInvoiceRenewal(supabase, stripe, invoice);
        await attachInvoiceDocuments(supabase, invoice);
        await ensureInvoiceReceiptSent(stripe, invoice);
        await logEmailEvent(supabase, {
          event_type: "receipt_sent",
          stripe_invoice_id: invoice.id,
          recipient_email: invoice.customer_email,
          detail: invoice.hosted_invoice_url || invoice.invoice_pdf || "stripe_receipt",
        });
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        console.warn("Invoice payment failed:", invoice.id, invoice.customer_email);
        await sendFailedPaymentReminder(supabase, stripe, invoice);
        break;
      }
      case "invoice.upcoming": {
        const invoice = event.data.object as Stripe.Invoice;
        await logRenewalReminder(supabase, invoice);
        break;
      }
      default:
        break;
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return new Response("Webhook handler failed", { status: 500 });
  }
});

type AdminClient = ReturnType<typeof createClient>;

async function fulfillCheckoutSession(
  supabase: AdminClient,
  stripe: Stripe,
  session: Stripe.Checkout.Session,
) {
  const sessionId = session.id;
  const metadata = session.metadata || {};
  const frequency = metadata.frequency === "monthly" ? "monthly" : "one_time";

  const amountTotal = session.amount_total ?? 0;
  const amountFromSession = amountTotal / 100;
  const currency = (session.currency || "usd").toLowerCase();

  const donorName = (metadata.donor_name || session.customer_details?.name || "Donor").slice(0, 200);
  const donorEmail = (
    metadata.donor_email ||
    session.customer_email ||
    session.customer_details?.email ||
    ""
  ).slice(0, 320);
  const tier = (metadata.tier || "healthcare").slice(0, 64);
  const message = metadata.message ? metadata.message.slice(0, 2000) : null;

  let paymentIntentId: string | null = null;
  if (typeof session.payment_intent === "string") {
    paymentIntentId = session.payment_intent;
  } else if (session.payment_intent && typeof session.payment_intent === "object") {
    paymentIntentId = session.payment_intent.id;
  }

  let subscriptionId: string | null = null;
  if (typeof session.subscription === "string") {
    subscriptionId = session.subscription;
  } else if (session.subscription && typeof session.subscription === "object") {
    subscriptionId = session.subscription.id;
  }

  let invoiceId: string | null = null;
  let hostedInvoiceUrl: string | null = null;
  let invoicePdfUrl: string | null = null;
  let receiptUrl: string | null = null;

  if (typeof session.invoice === "string") {
    invoiceId = session.invoice;
  } else if (session.invoice && typeof session.invoice === "object") {
    invoiceId = session.invoice.id;
    hostedInvoiceUrl = session.invoice.hosted_invoice_url;
    invoicePdfUrl = session.invoice.invoice_pdf;
  }

  if (subscriptionId && !invoiceId) {
    try {
      const sub = await stripe.subscriptions.retrieve(subscriptionId, {
        expand: ["latest_invoice"],
      });
      const latest = sub.latest_invoice;
      if (typeof latest === "string") invoiceId = latest;
      else if (latest && typeof latest === "object") {
        invoiceId = latest.id;
        hostedInvoiceUrl = latest.hosted_invoice_url;
        invoicePdfUrl = latest.invoice_pdf;
      }
    } catch (e) {
      console.warn("Could not load subscription invoice:", e);
    }
  }

  if (paymentIntentId) {
    try {
      const pi = await stripe.paymentIntents.retrieve(paymentIntentId, {
        expand: ["latest_charge"],
      });
      const charge = pi.latest_charge;
      if (charge && typeof charge === "object" && charge.receipt_url) {
        receiptUrl = charge.receipt_url;
      }
    } catch (e) {
      console.warn("Could not load payment intent receipt:", e);
    }
  }

  if (invoiceId && (!hostedInvoiceUrl || !invoicePdfUrl)) {
    try {
      const invoice = await stripe.invoices.retrieve(invoiceId);
      hostedInvoiceUrl = hostedInvoiceUrl || invoice.hosted_invoice_url;
      invoicePdfUrl = invoicePdfUrl || invoice.invoice_pdf;
    } catch (e) {
      console.warn("Could not load invoice docs:", e);
    }
  }

  const { data: existing } = await supabase
    .from("donations")
    .select("id")
    .eq("stripe_checkout_session_id", sessionId)
    .maybeSingle();
  if (existing) {
    await supabase
      .from("donations")
      .update({
        receipt_url: receiptUrl,
        hosted_invoice_url: hostedInvoiceUrl,
        invoice_pdf_url: invoicePdfUrl,
        stripe_invoice_id: invoiceId,
        payment_status: "paid",
        paid_at: new Date().toISOString(),
      })
      .eq("id", existing.id);
    return;
  }

  const row = {
    donor_name: donorName,
    donor_email: donorEmail || "unknown@example.com",
    amount: Number(metadata.amount || amountFromSession) || amountFromSession,
    tier,
    message,
    payment_status: "paid",
    currency,
    frequency,
    stripe_checkout_session_id: sessionId,
    stripe_payment_intent_id: paymentIntentId,
    stripe_subscription_id: subscriptionId,
    stripe_invoice_id: invoiceId,
    receipt_url: receiptUrl,
    hosted_invoice_url: hostedInvoiceUrl,
    invoice_pdf_url: invoicePdfUrl,
    paid_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("donations").insert(row);
  if (error) {
    if (error.code === "23505") return;
    throw error;
  }

  await logEmailEvent(supabase, {
    event_type: receiptUrl ? "receipt_sent" : "invoice_sent",
    stripe_checkout_session_id: sessionId,
    stripe_invoice_id: invoiceId,
    recipient_email: donorEmail,
    detail: receiptUrl || hostedInvoiceUrl || invoicePdfUrl,
  });
}

async function fulfillInvoiceRenewal(
  supabase: AdminClient,
  stripe: Stripe,
  invoice: Stripe.Invoice,
) {
  if (invoice.billing_reason === "subscription_create") {
    return;
  }

  const invoiceId = invoice.id;
  if (!invoiceId) return;

  const { data: existing } = await supabase
    .from("donations")
    .select("id")
    .eq("stripe_invoice_id", invoiceId)
    .maybeSingle();
  if (existing) {
    await attachInvoiceDocuments(supabase, invoice);
    return;
  }

  let subscriptionId: string | null = null;
  if (typeof invoice.subscription === "string") {
    subscriptionId = invoice.subscription;
  } else if (invoice.subscription && typeof invoice.subscription === "object") {
    subscriptionId = invoice.subscription.id;
  }
  if (!subscriptionId) return;

  let metadata: Stripe.Metadata = {};
  try {
    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    metadata = sub.metadata || {};
  } catch (e) {
    console.warn("Could not load subscription for renewal:", e);
  }

  const amount = (invoice.amount_paid ?? invoice.amount_due ?? 0) / 100;
  const currency = (invoice.currency || "usd").toLowerCase();
  const donorName = (metadata.donor_name || "Monthly donor").slice(0, 200);
  const donorEmail = (metadata.donor_email || invoice.customer_email || "").slice(0, 320);
  const tier = (metadata.tier || "healthcare").slice(0, 64);
  const message = metadata.message ? metadata.message.slice(0, 2000) : null;

  let paymentIntentId: string | null = null;
  if (typeof invoice.payment_intent === "string") {
    paymentIntentId = invoice.payment_intent;
  }

  const row = {
    donor_name: donorName,
    donor_email: donorEmail || "unknown@example.com",
    amount: Number(metadata.amount || amount) || amount,
    tier,
    message,
    payment_status: "paid",
    currency,
    frequency: "monthly",
    stripe_checkout_session_id: null,
    stripe_payment_intent_id: paymentIntentId,
    stripe_subscription_id: subscriptionId,
    stripe_invoice_id: invoiceId,
    receipt_url: null,
    hosted_invoice_url: invoice.hosted_invoice_url,
    invoice_pdf_url: invoice.invoice_pdf,
    paid_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("donations").insert(row);
  if (error) {
    if (error.code === "23505") return;
    throw error;
  }
}

async function attachInvoiceDocuments(supabase: AdminClient, invoice: Stripe.Invoice) {
  if (!invoice.id) return;

  const patch = {
    hosted_invoice_url: invoice.hosted_invoice_url,
    invoice_pdf_url: invoice.invoice_pdf,
    stripe_invoice_id: invoice.id,
  };

  const { data } = await supabase
    .from("donations")
    .select("id")
    .eq("stripe_invoice_id", invoice.id)
    .maybeSingle();

  if (data?.id) {
    await supabase.from("donations").update(patch).eq("id", data.id);
    return;
  }

  // Fallback: match by subscription for latest unpaid→paid cycle
  if (typeof invoice.subscription === "string") {
    await supabase
      .from("donations")
      .update(patch)
      .eq("stripe_subscription_id", invoice.subscription)
      .is("stripe_invoice_id", null);
  }
}

async function ensureInvoiceReceiptSent(stripe: Stripe, invoice: Stripe.Invoice) {
  if (!invoice.id) return;
  // For send_invoice collection, re-send; for charge_automatically Stripe emails receipt when enabled.
  // Attempting sendInvoice on paid auto-charge invoices is a no-op / safe failure.
  if (invoice.collection_method === "send_invoice" && invoice.status === "open") {
    try {
      await stripe.invoices.sendInvoice(invoice.id);
    } catch (e) {
      console.warn("sendInvoice failed:", e);
    }
  }
}

async function sendFailedPaymentReminder(
  supabase: AdminClient,
  stripe: Stripe,
  invoice: Stripe.Invoice,
) {
  if (!invoice.id) return;

  try {
    // Ensure customer gets a hosted invoice / pay link reminder
    if (invoice.status === "open" || invoice.status === "uncollectible") {
      try {
        await stripe.invoices.sendInvoice(invoice.id);
      } catch {
        // Already sent or charge_automatically — still log reminder with hosted URL
      }
    }

    const hosted = invoice.hosted_invoice_url;
    const email = invoice.customer_email;

    if (typeof invoice.subscription === "string") {
      const { data: rows } = await supabase
        .from("donations")
        .select("id, reminder_count")
        .eq("stripe_invoice_id", invoice.id);

      for (const row of rows || []) {
        await supabase
          .from("donations")
          .update({
            payment_status: "failed",
            last_reminder_at: new Date().toISOString(),
            reminder_count: (row.reminder_count || 0) + 1,
            hosted_invoice_url: hosted,
            invoice_pdf_url: invoice.invoice_pdf,
          })
          .eq("id", row.id);
      }

      if (!rows?.length) {
        // Insert a failed attempt marker so admins see it
        let metadata: Stripe.Metadata = {};
        try {
          const sub = await stripe.subscriptions.retrieve(invoice.subscription);
          metadata = sub.metadata || {};
        } catch {
          /* ignore */
        }
        await supabase.from("donations").insert({
          donor_name: (metadata.donor_name || "Monthly donor").slice(0, 200),
          donor_email: (metadata.donor_email || email || "unknown@example.com").slice(0, 320),
          amount: ((invoice.amount_due || 0) / 100) || Number(metadata.amount || 0) || 0,
          tier: (metadata.tier || "healthcare").slice(0, 64),
          message: metadata.message || null,
          payment_status: "failed",
          currency: (invoice.currency || "usd").toLowerCase(),
          frequency: "monthly",
          stripe_subscription_id: invoice.subscription,
          stripe_invoice_id: invoice.id,
          hosted_invoice_url: hosted,
          invoice_pdf_url: invoice.invoice_pdf,
          last_reminder_at: new Date().toISOString(),
          reminder_count: 1,
        });
      }
    }

    await logEmailEvent(supabase, {
      event_type: "payment_failed_reminder",
      stripe_invoice_id: invoice.id,
      recipient_email: email,
      detail: hosted || "payment_failed_reminder",
    });
  } catch (e) {
    console.error("Failed payment reminder error:", e);
  }
}

async function logRenewalReminder(supabase: AdminClient, invoice: Stripe.Invoice) {
  await logEmailEvent(supabase, {
    event_type: "renewal_reminder",
    stripe_invoice_id: invoice.id,
    recipient_email: invoice.customer_email,
    detail: `Upcoming invoice ${invoice.id} amount_due=${invoice.amount_due}`,
  });

  if (typeof invoice.subscription === "string") {
    await supabase
      .from("donations")
      .update({ last_reminder_at: new Date().toISOString() })
      .eq("stripe_subscription_id", invoice.subscription)
      .eq("payment_status", "paid");
  }
}

async function markFailed(supabase: AdminClient, session: Stripe.Checkout.Session) {
  const { error } = await supabase
    .from("donations")
    .update({ payment_status: "failed" })
    .eq("stripe_checkout_session_id", session.id);
  if (error) {
    console.warn("Failed to mark session failed:", error.message);
  }
}

async function logEmailEvent(
  supabase: AdminClient,
  input: {
    event_type: string;
    recipient_email?: string | null;
    detail?: string | null;
    stripe_invoice_id?: string | null;
    stripe_checkout_session_id?: string | null;
    donation_id?: string | null;
  },
) {
  const { error } = await supabase.from("donation_email_events").insert({
    event_type: input.event_type,
    recipient_email: input.recipient_email || null,
    detail: input.detail || null,
    stripe_invoice_id: input.stripe_invoice_id || null,
    stripe_checkout_session_id: input.stripe_checkout_session_id || null,
    donation_id: input.donation_id || null,
  });
  if (error) {
    console.warn("donation_email_events insert failed:", error.message);
  }
}
