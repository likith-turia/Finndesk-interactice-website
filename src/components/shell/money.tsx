/** Renders currency with the decimal portion smaller and raised — the "premium fintech" detail
 * from Mercury's balance display ($4,601,751.02), rather than a flat same-size string. */
export default function Money({ amount, currency = "₹" }: { amount: number; currency?: string }) {
  const [whole, decimal = "00"] = Math.abs(amount).toFixed(2).split(".");
  const sign = amount < 0 ? "−" : "";
  return (
    <span className="font-numeric tabular-nums">
      {sign}
      {currency}
      {Number(whole).toLocaleString("en-IN")}
      <span className="text-[0.62em] align-super">.{decimal}</span>
    </span>
  );
}
