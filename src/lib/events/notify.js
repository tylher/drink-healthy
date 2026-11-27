/* Tell the business something happened. Replace the body with your channel:
   email (Resend, Postmark), WhatsApp Business API, Slack, SMS.
   For now it logs, and posts JSON to OWNER_WEBHOOK_URL if you set one
   (Slack, Make, Zapier and n8n all accept this). It never throws, so a failed
   notification cannot break a customer's request. */

export async function notifyOwner(event, record) {
  const summary = {
    event,
    ref: record.ref,
    status: record.status,
    occasion: record.request.occasion,
    date: record.request.date,
    guests: record.request.guests,
    name: record.request.name,
    phone: record.request.phone,
  };
  console.log("[events]", JSON.stringify(summary));
  const url = process.env.OWNER_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(summary),
    });
  } catch (e) {
    console.error("[events] owner notification failed", e.message);
  }
}