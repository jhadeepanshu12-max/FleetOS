import { z } from "zod";
export const vehicleSchema = z.object({
  number: z.string().trim().min(4).max(20),
  type: z.string().trim().min(2).max(60),
  capacityTon: z.coerce.number().positive().max(200),
  ownership: z.enum(["OWN","ATTACHED"])
});
export const driverSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(16),
  licenceNumber: z.string().trim().min(4).max(40),
  licenceExpiry: z.coerce.date()
});
export const partySchema = z.object({
  name: z.string().trim().min(2).max(120),
  kind: z.enum(["CONSIGNOR","CONSIGNEE","BILLING"]),
  gstin: z.string().trim().max(15).optional().or(z.literal("")),
  creditDays: z.coerce.number().int().min(0).max(365)
});
export const bookingSchema = z.object({
  fromLocation: z.string().trim().min(2).max(100),
  toLocation: z.string().trim().min(2).max(100),
  goods: z.string().trim().min(2).max(160),
  packages: z.coerce.number().int().positive().max(100000),
  actualWeightKg: z.coerce.number().positive().max(1000000),
  chargedWeightKg: z.coerce.number().positive().max(1000000),
  freightBasis: z.enum(["PER_TON","PER_KG","PER_TRIP","FIXED"]),
  rate: z.coerce.number().nonnegative().max(100000000),
  gstMode: z.enum(["REVERSE_CHARGE","FORWARD_CHARGE"]),
  ewayBillNumber: z.string().max(30).optional()
});
