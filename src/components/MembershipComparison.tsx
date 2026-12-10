import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, Minus } from "lucide-react";
import { membershipPrice } from "@/lib/fitness";
export const BillingToggle = ({ annual, onChange }: { annual: boolean; onChange: (value: boolean) => void }) => (
  <div className="mb-8 flex flex-col items-center gap-2">
    <Tabs value={annual ? "annual" : "monthly"} onValueChange={v => onChange(v === "annual")}>
      <TabsList aria-label="Billing period"><TabsTrigger value="monthly">Monthly</TabsTrigger><TabsTrigger value="annual">Annual · 2 months free</TabsTrigger></TabsList>
    </Tabs>
    <p className="text-sm text-muted-foreground">{annual ? "Pay for 10 months. Train for 12." : "Monthly membership pricing"}</p>
  </div>
);
export const MembershipComparison = ({ plans, annual }: { plans: { id: string; name: string; price: number; features: string[] }[]; annual: boolean }) => {
  const features = [...new Set(plans.flatMap(p => p.features))];
  return <section className="mt-12 space-y-5">
    <h2 className="text-2xl font-bold">Compare memberships</h2>
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm"><caption className="sr-only">Membership prices and included benefits</caption>
        <thead className="bg-muted"><tr><th className="min-w-44 p-4 text-left">Benefits</th>{plans.map(p => <th key={p.id} className="min-w-32 p-4 text-center">{p.name}<div className="mt-1 font-normal text-primary">${membershipPrice(p.price, annual)}/{annual ? "year" : "month"}</div></th>)}</tr></thead>
        <tbody>{features.map(f => <tr key={f} className="border-t border-border"><th scope="row" className="p-4 text-left font-normal">{f}</th>{plans.map(p => <td key={p.id} className="p-4 text-center">{p.features.includes(f) ? <Check className="mx-auto h-5 w-5 text-primary" aria-label="Included" /> : <Minus className="mx-auto h-5 w-5 text-muted-foreground" aria-label="Not included" />}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </section>;
};
