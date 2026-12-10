CREATE TABLE public.class_sessions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, category text NOT NULL, instructor text NOT NULL,
 starts_at timestamptz NOT NULL, duration_minutes integer NOT NULL CHECK (duration_minutes > 0), capacity integer NOT NULL CHECK (capacity > 0), booked_count integer NOT NULL DEFAULT 0 CHECK (booked_count >= 0 AND booked_count <= capacity)
);
GRANT SELECT ON public.class_sessions TO anon, authenticated;
GRANT ALL ON public.class_sessions TO service_role;
ALTER TABLE public.class_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public timetable" ON public.class_sessions FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX class_sessions_starts_at_idx ON public.class_sessions(starts_at);
CREATE TABLE public.class_bookings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, class_session_id uuid NOT NULL REFERENCES public.class_sessions(id), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id, class_session_id)
);
GRANT SELECT ON public.class_bookings TO authenticated;
GRANT ALL ON public.class_bookings TO service_role;
ALTER TABLE public.class_bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own bookings" ON public.class_bookings FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX class_bookings_session_idx ON public.class_bookings(class_session_id);
CREATE TABLE public.trial_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL UNIQUE, display_name text NOT NULL CHECK (length(trim(display_name)) BETWEEN 1 AND 100), preferred_date date NOT NULL, status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','approved','declined')), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.trial_requests TO authenticated;
GRANT ALL ON public.trial_requests TO service_role;
ALTER TABLE public.trial_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own trial" ON public.trial_requests FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE FUNCTION public.set_class_booking(_session_id uuid, _book boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.class_sessions; uid uuid := auth.uid();
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Sign in to book a class'; END IF;
 SELECT * INTO s FROM public.class_sessions WHERE id = _session_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Class not found'; END IF;
 IF s.starts_at <= now() THEN RAISE EXCEPTION 'This class has already started'; END IF;
 IF _book THEN
  IF EXISTS(SELECT 1 FROM public.class_bookings WHERE user_id = uid AND class_session_id = _session_id) THEN RAISE EXCEPTION 'You already booked this class'; END IF;
  IF s.booked_count >= s.capacity THEN RAISE EXCEPTION 'This class is full'; END IF;
  INSERT INTO public.class_bookings(user_id,class_session_id) VALUES(uid,_session_id);
  UPDATE public.class_sessions SET booked_count = booked_count + 1 WHERE id = _session_id;
 ELSE
  DELETE FROM public.class_bookings WHERE user_id = uid AND class_session_id = _session_id;
  IF FOUND THEN UPDATE public.class_sessions SET booked_count = booked_count - 1 WHERE id = _session_id; END IF;
 END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.set_class_booking(uuid,boolean) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.set_class_booking(uuid,boolean) TO authenticated,service_role;
CREATE FUNCTION public.request_day_pass(_name text, _date date) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in to request a pass'; END IF;
 IF _name IS NULL OR length(trim(_name)) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Enter a name between 1 and 100 characters'; END IF;
 IF _date IS NULL OR _date < CURRENT_DATE OR _date > CURRENT_DATE + 30 THEN RAISE EXCEPTION 'Choose a date within the next 30 days'; END IF;
 INSERT INTO public.trial_requests(user_id,display_name,preferred_date) VALUES(auth.uid(),trim(_name),_date);
END $$;
REVOKE EXECUTE ON FUNCTION public.request_day_pass(text,date) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.request_day_pass(text,date) TO authenticated,service_role;
INSERT INTO public.class_sessions(title,category,instructor,starts_at,duration_minutes,capacity)
SELECT title, category, instructor, ((CURRENT_DATE + d)::timestamp + make_interval(hours => hour)) AT TIME ZONE 'UTC', duration, capacity
FROM generate_series(1,21) d CROSS JOIN (VALUES ('Morning Yoga','Mind & Body','Maya Chen',7,45,16),('Strength Circuit','Strength','Alex Morgan',12,50,12),('Evening HIIT','Cardio','Jordan Lee',18,40,20)) AS samples(title,category,instructor,hour,duration,capacity);
ALTER PUBLICATION supabase_realtime ADD TABLE public.class_sessions;