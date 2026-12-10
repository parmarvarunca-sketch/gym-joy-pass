import { z } from "zod";

export const fitnessSchema = z.object({
  weight: z.coerce.number().min(30).max(300),
  height: z.coerce.number().min(100).max(250),
  age: z.coerce.number().int().min(18).max(100),
  sex: z.enum(["male", "female"]),
  activity: z.enum(["1.2", "1.375", "1.55", "1.725", "1.9"]),
  goal: z.enum(["maintain", "lose", "gain"]),
});
export function calculateFitness(input: z.input<typeof fitnessSchema>) {
  const data = fitnessSchema.parse(input);
  const bmi = data.weight / (data.height / 100) ** 2;
  const bmr = 10 * data.weight + 6.25 * data.height - 5 * data.age + (data.sex === "male" ? 5 : -161);
  const tdee = Math.round(bmr * Number(data.activity));
  const calories = Math.round(tdee * (data.goal === "lose" ? 0.85 : data.goal === "gain" ? 1.1 : 1));
  return { bmi, category: bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy range" : bmi < 30 ? "Overweight" : "Obesity range", tdee, calories, protein: Math.round(calories * 0.3 / 4), fat: Math.round(calories * 0.25 / 9), carbs: Math.round(calories * 0.45 / 4) };
}
export function membershipPrice(monthly: number, annual: boolean) {
  return annual ? monthly * 10 : monthly;
}
