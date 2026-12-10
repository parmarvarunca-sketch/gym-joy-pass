import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { addDays, addWeeks, endOfWeek, format, isSameDay, startOfWeek } from "date-fns";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
const Classes = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [week, setWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [category, setCategory] = useState("All");
  const [day, setDay] = useState("all");
  const [mine, setMine] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const end = endOfWeek(week, { weekStartsOn: 1 });
  const key = ["classes", week.toISOString()];
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null));
    return () => subscription.unsubscribe();
  }, []);
  const classes = useQuery({ queryKey: key, queryFn: async () => {
    const { data, error } = await supabase.from("class_sessions").select("*").gte("starts_at", week.toISOString()).lte("starts_at", end.toISOString()).order("starts_at");
    if (error) throw error;
    return data;
  }});
  const bookings = useQuery({ queryKey: ["bookings", userId], enabled: !!userId, queryFn: async () => {
    if (!userId) return [];
    const { data, error } = await supabase.from("class_bookings").select("class_session_id").eq("user_id", userId);
    if (error) throw error;
    return data;
  }});
  useEffect(() => {
    const channel = supabase.channel(`class-capacity-${week.toISOString()}-${Math.random().toString(36).slice(2)}`).on("postgres_changes", { event: "UPDATE", schema: "public", table: "class_sessions", filter: `starts_at=gte.${week.toISOString()}` }, () => { queryClient.invalidateQueries({ queryKey: ["classes", week.toISOString()] }); queryClient.invalidateQueries({ queryKey: ["bookings"] }); }).subscribe(status => { setLive(status === "SUBSCRIBED"); if (status === "SUBSCRIBED") queryClient.invalidateQueries({ queryKey: ["classes", week.toISOString()] }); });
    return () => { supabase.removeChannel(channel); };
  }, [week, queryClient]);
  const book = async (id: string, already: boolean) => {
    if (!userId) { navigate("/auth?next=" + encodeURIComponent("/classes")); return; }
    setBusy(id);
    const { error } = await supabase.rpc("set_class_booking", { _session_id: id, _book: !already });
    if (error) toast.error(error.message);
    else toast.success(already ? "Booking cancelled" : "Your spot is booked");
    await Promise.all([classes.refetch(), bookings.refetch()]);
    setBusy(null);
  };
  const bookedIds = new Set(bookings.data?.map(b => b.class_session_id));
  const filtered = classes.data?.filter(c => (category === "All" || c.category === category) && (day === "all" || isSameDay(new Date(c.starts_at), addDays(week, Number(day)))) && (!mine || bookedIds.has(c.id))) ?? [];
  return <main className="min-h-screen bg-background"><div className="container mx-auto max-w-6xl space-y-7 px-4 py-8">
    <Button variant="ghost" onClick={() => navigate("/")}><ArrowLeft className="mr-2 h-4 w-4" />Back to Home</Button>
    <header className="flex flex-wrap items-end justify-between gap-4"><div><CalendarDays className="mb-3 h-8 w-8 text-primary" /><h1 className="text-3xl font-bold sm:text-4xl">Class Schedule</h1><p className="mt-3 text-muted-foreground">Sample classes · Times shown in {Intl.DateTimeFormat().resolvedOptions().timeZone}</p></div><Badge variant="secondary">{live ? "Live capacity" : "Connecting live capacity…"}</Badge></header>
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-4"><div className="flex items-center gap-3"><Button variant="outline" size="icon" aria-label="Previous week" onClick={() => { setWeek(addWeeks(week, -1)); setDay("all"); }}><ArrowLeft className="h-4 w-4" /></Button><h2 className="text-sm font-semibold sm:text-base">{format(week, "MMM d")} – {format(end, "MMM d, yyyy")}</h2><Button variant="outline" size="icon" aria-label="Next week" onClick={() => { setWeek(addWeeks(week, 1)); setDay("all"); }}><ArrowRight className="h-4 w-4" /></Button></div><Button variant="ghost" onClick={() => { setWeek(startOfWeek(new Date(), { weekStartsOn: 1 })); setDay("all"); }}>This week</Button></div>
    <div className="space-y-4"><Tabs value={category} onValueChange={setCategory}><TabsList className="flex h-auto flex-wrap justify-start gap-1">{["All", "Strength", "Cardio", "Mind & Body"].map(c => <TabsTrigger key={c} value={c}>{c}</TabsTrigger>)}</TabsList></Tabs><div className="flex flex-wrap gap-2"><Button size="sm" variant={day === "all" ? "default" : "outline"} onClick={() => setDay("all")}>All days</Button>{Array.from({length: 7}, (_, i) => <Button size="sm" key={i} variant={day === String(i) ? "default" : "outline"} onClick={() => setDay(String(i))}>{format(addDays(week, i), "EEE d")}</Button>)}{userId && <Button size="sm" variant={mine ? "secondary" : "outline"} aria-pressed={mine} onClick={() => setMine(!mine)}>My bookings</Button>}</div></div>
    {classes.isLoading ? <p role="status">Loading classes…</p> : classes.isError || bookings.isError ? <div role="alert" className="space-y-3"><p>Could not load the schedule or bookings.</p><Button variant="outline" onClick={() => { classes.refetch(); bookings.refetch(); }}>Try again</Button></div> : !filtered.length ? <p className="py-12 text-center text-muted-foreground">{mine ? "No bookings match these filters." : "No classes scheduled for this selection."}</p> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(c => {
      const booked = bookedIds.has(c.id), full = c.booked_count >= c.capacity, past = new Date(c.starts_at) <= new Date();
      return <Card key={c.id} className="rounded-lg"><CardContent className="space-y-4 p-5"><div className="flex items-center justify-between gap-2"><Badge variant="secondary">{c.category}</Badge>{booked && <Badge>Booked</Badge>}</div><div><h3 className="text-xl font-bold">{c.title}</h3><p className="mt-1 text-sm text-muted-foreground">With {c.instructor}</p></div><p className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4 text-primary" />{format(new Date(c.starts_at), "EEE, MMM d · HH:mm")} · {c.duration_minutes} min</p><div className="space-y-2"><div className="flex justify-between text-sm"><span className="flex items-center gap-1"><Users className="h-4 w-4" />{c.booked_count}/{c.capacity} booked</span><span className={full ? "text-destructive" : "text-primary"}>{c.capacity - c.booked_count} left</span></div><Progress value={c.booked_count / c.capacity * 100} aria-label={`${c.title} capacity`} /></div><Button className="w-full" variant={booked ? "outline" : "default"} disabled={busy !== null || past || (!booked && full) || (!!userId && bookings.isLoading)} onClick={() => book(c.id, booked)}>{busy === c.id ? "Saving…" : past ? "Class ended" : booked ? "Cancel Booking" : full ? "Class Full" : "Book Spot"}</Button></CardContent></Card>;
    })}</div>}
  </div></main>;
};
export default Classes;
