import { describe, expect, it } from "vitest";
import { calculateFreight, calculateGtaGst, calculateTripPnl, calculateMileage, ageingBucket, driverAdvanceBalance } from "../lib/engine";
describe("FleetOS domain engine", () => {
 it("calculates freight per ton and extras", () => expect(calculateFreight({basis:"PER_TON",rate:2500,chargedWeightKg:4000,loading:500}).total).toBe(10500));
 it("calculates per kg", () => expect(calculateFreight({basis:"PER_KG",rate:2,chargedWeightKg:1200}).total).toBe(2400));
 it("calculates reverse charge liability separately", () => expect(calculateGtaGst(10000,5,"REVERSE_CHARGE",true).reverseChargeLiability).toBe(500));
 it("splits forward charge intra-state GST", () => expect(calculateGtaGst(10000,5,"FORWARD_CHARGE",false).cgst).toBe(250));
 it("calculates trip P&L", () => expect(calculateTripPnl(30000,8000,2000,5000).profit).toBe(15000));
 it("calculates mileage", () => expect(calculateMileage(1000,1300,60).kmPerLitre).toBe(5));
 it("calculates ageing bucket", () => expect(ageingBucket(new Date("2026-10-01T00:00:00Z"),new Date("2026-11-15T00:00:00Z"))).toBe("31-60"));
 it("settles driver advance", () => expect(driverAdvanceBalance(5000,[1000,1500]).balance).toBe(2500));
});
