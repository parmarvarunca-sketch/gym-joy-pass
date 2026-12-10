import { describe, expect, test } from "bun:test";
import { calculateFitness, fitnessSchema, membershipPrice } from "../src/lib/fitness";
const input = { weight: 80, height: 180, age: 30, sex: "male" as const, activity: "1.55" as const, goal: "maintain" as const };
describe("fitness estimates", () => {
  test("BMI uses kilograms and metres", () => { expect(calculateFitness(input).bmi).toBeCloseTo(24.69, 2); });
  test("TDEE uses Mifflin-St Jeor and activity multiplier", () => { expect(calculateFitness(input).tdee).toBe(2759); expect(calculateFitness({ ...input, sex: "female" }).tdee).toBe(2501); });
  test("macros allocate 30% protein, 25% fat and 45% carbs", () => { const r = calculateFitness(input); expect([r.protein, r.fat, r.carbs]).toEqual([207, 77, 310]); });
  test("goal targets adjust estimated maintenance", () => { expect(calculateFitness({...input, goal: "lose"}).calories).toBe(2345); expect(calculateFitness({...input, goal: "gain"}).calories).toBe(3035); });
  test("invalid measurements and children are rejected", () => { expect(fitnessSchema.safeParse({...input, weight: 0}).success).toBe(false); expect(fitnessSchema.safeParse({...input, age: 17}).success).toBe(false); });
});
test("annual membership gives two months free", () => { expect(membershipPrice(20, true)).toBe(200); expect(membershipPrice(35, true)).toBe(350); expect(membershipPrice(50, true)).toBe(500); expect(membershipPrice(35, false)).toBe(35); });
