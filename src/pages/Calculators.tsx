import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculateFitness, fitnessSchema } from "@/lib/fitness";
import { toast } from "sonner";
const Calculators = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState("bmi");
  const [values, setValues] = useState({ weight: "", height: "", age: "", sex: "male", activity: "1.2", goal: "maintain" });
  const [result, setResult] = useState<ReturnType<typeof calculateFitness> | null>(null);
  const update = (key: string, value: string) => { setValues(v => ({ ...v, [key]: value })); setResult(null); };
  const calculate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = fitnessSchema.safeParse(values);
    if (!parsed.success) { toast.error("Enter valid adult measurements: age 18–100, weight 30–300 kg, height 100–250 cm."); return; }
    setResult(calculateFitness(parsed.data));
  };
  return <main className="min-h-screen bg-background"><div className="container mx-auto max-w-5xl space-y-8 px-4 py-8">
    <Button variant="ghost" onClick={() => navigate("/")}><ArrowLeft className="mr-2 h-4 w-4" />Back to Home</Button>
    <header><Calculator className="mb-3 h-8 w-8 text-primary" /><h1 className="text-3xl font-bold sm:text-4xl">Fitness Calculators</h1><p className="mt-3 text-muted-foreground">Your body metrics and daily nutrition estimates.</p></header>
    <Tabs value={mode} onValueChange={setMode}><TabsList className="grid w-full max-w-md grid-cols-3"><TabsTrigger value="bmi">BMI</TabsTrigger><TabsTrigger value="tdee">TDEE</TabsTrigger><TabsTrigger value="macros">Macros</TabsTrigger></TabsList></Tabs>
    <div className="grid gap-8 md:grid-cols-2">
      <form className="space-y-5" onSubmit={calculate}>
        <div className="grid grid-cols-2 gap-4">{[["weight", "Weight (kg)", 30, 300], ["height", "Height (cm)", 100, 250], ["age", "Age", 18, 100]].map(([key, label, min, max]) => <div key={key} className="space-y-2"><Label htmlFor={String(key)}>{label}</Label><Input id={String(key)} type="number" min={min} max={max} step={key === "age" ? 1 : 0.1} required value={values[key as keyof typeof values]} onChange={e => update(String(key), e.target.value)} /></div>)}<div className="space-y-2"><Label>Sex used in formula</Label><Select value={values.sex} onValueChange={v => update("sex", v)}><SelectTrigger aria-label="Sex used in formula"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent></Select></div></div>
        <div className="space-y-2"><Label>Activity level</Label><Select value={values.activity} onValueChange={v => update("activity", v)}><SelectTrigger aria-label="Activity level"><SelectValue /></SelectTrigger><SelectContent>{[["1.2", "Sedentary · little exercise"], ["1.375", "Light · 1–3 days/week"], ["1.55", "Moderate · 3–5 days/week"], ["1.725", "Very active · 6–7 days/week"], ["1.9", "Extra active · physical job + training"]].map(([v, label]) => <SelectItem key={v} value={v}>{label}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label>Goal</Label><Select value={values.goal} onValueChange={v => update("goal", v)}><SelectTrigger aria-label="Goal"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="maintain">Maintain weight</SelectItem><SelectItem value="lose">Lose weight</SelectItem><SelectItem value="gain">Gain weight</SelectItem></SelectContent></Select></div>
        <Button type="submit" className="w-full"><Calculator className="mr-2 h-4 w-4" />Calculate</Button>
      </form>
      <section aria-live="polite" className="space-y-6 border-t border-border pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
        <h2 className="text-xl font-semibold">{mode === "bmi" ? "Body Mass Index" : mode === "tdee" ? "Daily Energy Expenditure" : "Daily Macro Targets"}</h2>
        {!result ? <p className="text-muted-foreground">Enter your measurements to see your estimate.</p> : mode === "bmi" ? <><p className="text-5xl font-bold text-primary">{result.bmi.toFixed(1)}</p><p className="font-medium">{result.category}</p><p className="text-sm text-muted-foreground">Adult healthy BMI reference: 18.5–24.9. BMI does not distinguish muscle from body fat.</p></> : mode === "tdee" ? <><p className="text-4xl font-bold text-primary">{result.tdee.toLocaleString()} <span className="text-base font-normal">kcal/day</span></p><p>Estimated calories to maintain your current weight.</p><p className="text-sm text-muted-foreground">Based on the Mifflin–St Jeor equation and your activity level.</p></> : <><p className="text-4xl font-bold text-primary">{result.calories.toLocaleString()} <span className="text-base font-normal">kcal/day</span></p><div className="grid grid-cols-3 gap-3">{[["Protein", result.protein, "30%"], ["Carbs", result.carbs, "45%"], ["Fat", result.fat, "25%"]].map(([name, value, percent]) => <div key={name} className="space-y-2 border-b-2 border-primary pb-4"><p className="text-sm">{name}</p><p className="text-2xl font-bold">{value}g</p><p className="text-xs text-muted-foreground">{percent} of calories</p></div>)}</div><p className="text-sm text-muted-foreground">Weight loss uses a 15% deficit; weight gain a 10% surplus.</p></>}
        <p className="text-xs leading-relaxed text-muted-foreground">Estimates for adults, not medical advice. Not intended for pregnancy, eating disorders, or medical nutrition planning. Consult a qualified professional for personalised guidance.</p>
      </section>
    </div>
  </div></main>;
};
export default Calculators;
