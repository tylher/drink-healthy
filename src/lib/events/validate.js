/* Validation shared by the browser (instant feedback) and the server (the real check).
   No Node-only imports here on purpose. */

export const TIME_WINDOWS = ["morning", "afternoon", "evening", "not-sure"];
export const CONTACT_METHODS = ["whatsapp", "call", "email"];

const str = (v) => (typeof v === "string" ? v.trim() : "");

// "YYYY-MM-DD" for today in Lagos, the same on server and browser
export function todayLagos(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(d);
}

/* Nigerian mobile numbers: 0801 234 5678, +234 801 234 5678 or 2348012345678.
   Returns +234XXXXXXXXXX or "" if it is not valid. */
export function normalizePhone(input) {
  let d = str(input).replace(/[\s\-().]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("234")) d = d.slice(3);
  else if (d.startsWith("0")) d = d.slice(1);
  return /^[789]\d{9}$/.test(d) ? `+234${d}` : "";
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateRequest(input = {}) {
  const errors = {};
  const v = {};

  v.occasion = str(input.occasion);
  if (v.occasion.length < 2 || v.occasion.length > 60) errors.occasion = "Choose what you are celebrating.";
  v.occasionOther = str(input.occasionOther).slice(0, 60);
  if (v.occasion === "Something else" && v.occasionOther.length < 2)
    errors.occasionOther = "Tell us a little about the occasion.";

  v.date = str(input.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date) || Number.isNaN(Date.parse(v.date))) {
    errors.date = "Choose the date of your event.";
  } else if (v.date < todayLagos(1)) {
    errors.date = "Choose a date from tomorrow onwards.";
  } else if (v.date > todayLagos(730)) {
    errors.date = "Choose a date within the next two years.";
  }
  v.timeWindow = TIME_WINDOWS.includes(input.timeWindow) ? input.timeWindow : "not-sure";

  v.guests = Number.parseInt(input.guests, 10);
  if (!Number.isInteger(v.guests) || v.guests < 5 || v.guests > 2000)
    errors.guests = "Enter a guest number between 5 and 2000.";

  v.venueArea = str(input.venueArea);
  if (v.venueArea.length < 2 || v.venueArea.length > 80) errors.venueArea = "Tell us the area of the venue, for example Lekki Phase 1.";
  v.venueAddress = str(input.venueAddress).slice(0, 200);

  v.drinks = Array.isArray(input.drinks)
    ? [...new Set(input.drinks.filter((d) => typeof d === "string" && d.length < 60))].slice(0, 12)
    : [];
  v.drinksSurprise = input.drinksSurprise === true;
  v.notes = str(input.notes).slice(0, 600);

  v.name = str(input.name);
  if (v.name.length < 2 || v.name.length > 80) errors.name = "Enter your name.";
  v.phone = normalizePhone(input.phone);
  if (!v.phone) errors.phone = "Enter a Nigerian mobile number, for example 0801 234 5678.";
  v.email = str(input.email).toLowerCase();
  if (v.email && !EMAIL.test(v.email)) errors.email = "That email address does not look right.";
  v.contactMethod = CONTACT_METHODS.includes(input.contactMethod) ? input.contactMethod : "whatsapp";
  if (v.contactMethod === "email" && !v.email) errors.email = "Add your email, or choose another way to reach you.";

  return { ok: Object.keys(errors).length === 0, errors, value: v };
}

/* The quote the business sends. Prices arrive in naira and leave as kobo. */
export function validateQuote(input = {}) {
  const errors = {};
  const items = (Array.isArray(input.items) ? input.items : []).slice(0, 30).map((i) => ({
    description: str(i?.description).slice(0, 120),
    qty: Number.parseInt(i?.qty, 10),
    unitKobo: Math.round(Number(i?.unitNaira) * 100),
  }));
  if (!items.length) errors.items = "Add at least one line.";
  items.forEach((i, k) => {
    if (i.description.length < 2) errors[`items.${k}.description`] = "Describe this line.";
    if (!Number.isInteger(i.qty) || i.qty < 1 || i.qty > 5000) errors[`items.${k}.qty`] = "Quantity 1 to 5000.";
    if (!Number.isFinite(i.unitKobo) || i.unitKobo < 0 || i.unitKobo > 1e10) errors[`items.${k}.unit`] = "Enter a valid price.";
  });

  const deliveryFeeKobo = Math.round(Number(input.deliveryFeeNaira || 0) * 100);
  if (!Number.isFinite(deliveryFeeKobo) || deliveryFeeKobo < 0) errors.deliveryFee = "Enter a valid delivery fee.";

  const depositPercent = Number.parseInt(input.depositPercent, 10);
  if (!Number.isInteger(depositPercent) || depositPercent < 10 || depositPercent > 100)
    errors.depositPercent = "Deposit must be between 10% and 100%.";

  const validUntil = str(input.validUntil);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(validUntil) || validUntil < todayLagos(0) || validUntil > todayLagos(90))
    errors.validUntil = "Choose an expiry date within the next 90 days.";

  const note = str(input.note).slice(0, 600);

  const value = { items, deliveryFeeKobo, depositPercent, validUntil, note };
  const total = items.reduce((s, i) => s + (i.qty || 0) * (i.unitKobo || 0), 0) + (deliveryFeeKobo || 0);
  if (!errors.items && total <= 0) errors.items = "The quote total must be more than zero.";
  return { ok: Object.keys(errors).length === 0, errors, value };
}