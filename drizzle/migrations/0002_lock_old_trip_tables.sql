DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT policyname, tablename FROM pg_policies WHERE schemaname='public'
    AND tablename IN ('campsite_votes','checks','expenses','notes','trip_settings','item_prices')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;
REVOKE ALL ON public.campsite_votes, public.checks, public.expenses, public.notes, public.trip_settings, public.item_prices FROM anon, authenticated;