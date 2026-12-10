import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import { Ticket, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { format, addDays } from "date-fns";
const schema = z.object({ name: z.string().trim().min(1).max(100), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });
export const TrialModal = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(params.get("trial") === "1");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<{ preferred_date: string; status: string } | null>(null);
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    if (!open) return;
    let active = true;
    setChecking(true);
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase.from("trial_requests").select("preferred_date,status").eq("user_id", user.id).maybeSingle();
        if (active) { if (error) toast.error("Could not load your trial request"); else setSaved(data); }
      }
      if (active) setChecking(false);
    })();
    return () => { active = false; };
  }, [open]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ name, date });
    const today = format(new Date(), "yyyy-MM-dd"), latest = format(addDays(new Date(), 30), "yyyy-MM-dd");
    if (!parsed.success || date < today || date > latest) { toast.error("Enter your name and a date within the next 30 days"); return; }
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/auth?next=" + encodeURIComponent("/plans?trial=1")); return; }
      const { error } = await supabase.rpc("request_day_pass", { _name: parsed.data.name, _date: date });
      if (error) throw error;
      setSaved({ preferred_date: date, status: "requested" });
      toast.success("Day-pass request saved");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not request your pass. You may already have a request."); }
    finally { setBusy(false); }
  };
  return <Dialog open={open} onOpenChange={value => { setOpen(value); if (!value && params.has("trial")) { params.delete("trial"); setParams(params, { replace: true }); } }}>
    <DialogTrigger asChild><Button variant="secondary"><Ticket className="mr-2 h-4 w-4" />Free Day-Pass</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
      <DialogHeader><DialogTitle>Try FitLife for a day</DialogTitle><DialogDescription>One free trial request per member. No payment required. Your visit is subject to gym approval.</DialogDescription></DialogHeader>
      {checking ? <p role="status">Loading your request…</p> : saved ? <div className="space-y-3 py-4"><CheckCircle className="h-8 w-8 text-primary" /><h3 className="font-semibold">Trial {saved.status}</h3><p>Preferred visit: {format(new Date(saved.preferred_date + "T12:00:00"), "PPP")}</p><p className="text-sm text-muted-foreground">{saved.status === "requested" ? "Your request is saved and awaiting gym approval. This is not a confirmed entry pass." : saved.status === "approved" ? "Your visit has been approved." : "Your request was declined."}</p></div> : <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2"><Label htmlFor="trial-name">Full name</Label><Input id="trial-name" value={name} onChange={e => setName(e.target.value)} maxLength={100} required /></div>
        <div className="space-y-2"><Label htmlFor="trial-date">Preferred visit date</Label><Input id="trial-date" type="date" min={format(new Date(), "yyyy-MM-dd")} max={format(addDays(new Date(), 30), "yyyy-MM-dd")} value={date} onChange={e => setDate(e.target.value)} required /></div>
        <Button className="w-full" disabled={busy} type="submit">{busy ? "Saving…" : "Request Free Pass"}</Button><p className="text-xs text-muted-foreground">Sign-in is required to save your request.</p>
      </form>}
    </DialogContent>
  </Dialog>;
};
