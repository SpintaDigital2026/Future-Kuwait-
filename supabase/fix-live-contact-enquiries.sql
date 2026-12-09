-- One-time fix for the LIVE site's Supabase project (zsjhwghrhiiqftqygzlt).
-- Creates the table the "Leave a message" and "Book a call" forms save to.
-- Without it the forms fail with: Could not find the table 'public.contact_enquiries' in the schema cache
--
-- Run in: Supabase dashboard → project zsjhwghrhiiqftqygzlt → SQL Editor → paste → Run.
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('message', 'booking')),
  name text NOT NULL,
  email text NOT NULL,
  company text,
  topic text,
  message text NOT NULL,
  preferred_date date,
  preferred_time text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS contact_enquiries_booking_slot
  ON public.contact_enquiries (preferred_date, preferred_time)
  WHERE kind = 'booking';

ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Anyone can submit contact enquiries"
  ON public.contact_enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can read contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Admins can read contact enquiries"
  ON public.contact_enquiries
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.list_booked_contact_slots()
RETURNS TABLE (preferred_date date, preferred_time text)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT contact_enquiries.preferred_date, contact_enquiries.preferred_time
  FROM public.contact_enquiries
  WHERE contact_enquiries.kind = 'booking';
$$;

REVOKE ALL ON FUNCTION public.list_booked_contact_slots() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_booked_contact_slots() TO anon, authenticated;

-- Make the new table visible to the API immediately.
NOTIFY pgrst, 'reload schema';
