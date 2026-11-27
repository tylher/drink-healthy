/* Money is always stored and calculated as whole kobo (integers), never as floats. */

export const toKobo = (naira) => Math.round(Number(naira) * 100);

export function formatNaira(kobo) {
  const hasFraction = Math.round(kobo) % 100 !== 0;
  return (
    "₦" +
    (kobo / 100).toLocaleString("en-NG", {
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

/* quote = { items: [{ qty, unitKobo }], deliveryFeeKobo, depositPercent }
   The server calculates this. The browser only ever displays it. */
export function quoteTotals(quote) {
  const itemsKobo = quote.items.reduce((sum, i) => sum + i.qty * i.unitKobo, 0);
  const total = itemsKobo + (quote.deliveryFeeKobo || 0);
  const deposit = Math.min(total, Math.round((total * quote.depositPercent) / 100));
  return { itemsKobo, total, deposit, balance: total - deposit };
}