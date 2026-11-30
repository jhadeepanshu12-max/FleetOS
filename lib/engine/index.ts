export type FreightBasis = "PER_TON" | "PER_KG" | "PER_TRIP" | "FIXED";
export type GstMode = "REVERSE_CHARGE" | "FORWARD_CHARGE";

export type FreightInput = {
  basis: FreightBasis; rate: number; chargedWeightKg: number;
  loading?: number; detention?: number; halting?: number; otherCharges?: number;
};
const money = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const nonNegative = (n: number, field: string) => {
  if (!Number.isFinite(n) || n < 0) throw new Error(`${field} must be a non-negative number`);
};
export function calculateFreight(input: FreightInput) {
  nonNegative(input.rate, "rate");
  nonNegative(input.chargedWeightKg, "chargedWeightKg");
  const extras = ["loading", "detention", "halting", "otherCharges"]
    .map(k => input[k as keyof FreightInput] as number | undefined ?? 0);
  extras.forEach((v, i) => nonNegative(v, `extra_${i}`));
  const base = input.basis === "PER_TON" ? input.chargedWeightKg / 1000 * input.rate
    : input.basis === "PER_KG" ? input.chargedWeightKg * input.rate
    : input.rate;
  const extraTotal = extras.reduce((a,b) => a+b, 0);
  return { base: money(base), extras: money(extraTotal), total: money(base + extraTotal) };
}
export function calculateGtaGst(taxableAmount: number, ratePercent: number, mode: GstMode, interState: boolean) {
  nonNegative(taxableAmount, "taxableAmount"); nonNegative(ratePercent, "ratePercent");
  const totalTax = money(taxableAmount * ratePercent / 100);
  return { mode, totalTax: mode === "REVERSE_CHARGE" ? 0 : totalTax,
    reverseChargeLiability: mode === "REVERSE_CHARGE" ? totalTax : 0,
    cgst: mode === "FORWARD_CHARGE" && !interState ? money(totalTax/2) : 0,
    sgst: mode === "FORWARD_CHARGE" && !interState ? money(totalTax/2) : 0,
    igst: mode === "FORWARD_CHARGE" && interState ? totalTax : 0 };
}
export function calculateTripPnl(revenue: number, expenses: number, driverPay = 0, vehicleHire = 0) {
  [revenue, expenses, driverPay, vehicleHire].forEach((v,i)=>nonNegative(v,`amount_${i}`));
  const totalCosts = money(expenses + driverPay + vehicleHire);
  return { revenue: money(revenue), totalCosts, profit: money(revenue-totalCosts) };
}
export function calculateMileage(startOdometer: number, endOdometer: number, dieselLitres: number) {
  if (endOdometer < startOdometer) throw new Error("End odometer cannot be less than start odometer");
  nonNegative(dieselLitres, "dieselLitres");
  const km = money(endOdometer-startOdometer);
  return { km, kmPerLitre: dieselLitres === 0 ? null : money(km/dieselLitres) };
}
export function ageingBucket(dueDate: Date, asOf = new Date()) {
  const days = Math.max(0, Math.floor((asOf.getTime()-dueDate.getTime())/86400000));
  return days <= 30 ? "0-30" : days <= 60 ? "31-60" : days <= 90 ? "61-90" : "90+";
}
export function driverAdvanceBalance(advance: number, settlements: number[]) {
  nonNegative(advance,"advance"); settlements.forEach(v=>nonNegative(v,"settlement"));
  const settled = money(settlements.reduce((a,b)=>a+b,0));
  return { advance: money(advance), settled, balance: money(advance-settled), overSettled: settled>advance };
}
export function financialYear(date: Date) {
  const y = date.getFullYear(), start = date.getMonth() >= 3 ? y : y-1;
  return `${start}-${String(start+1).slice(-2)}`;
}
