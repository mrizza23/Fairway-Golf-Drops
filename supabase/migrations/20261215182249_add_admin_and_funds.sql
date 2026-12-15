/*
# Fairway Drops — admin access + wallet top-up

1. Purpose
- Adds an `is_admin()` helper so the business owner can manage prize pools,
  categories, and promotions from the admin screen.
- Adds `add_funds(amount)` — the demo wallet top-up (replaces a real payment
  provider later). Server-side only, capped per call.
- Updates the new-user trigger to auto-promote accounts whose email starts
  with "admin" (demo bootstrap for the owner account).

2. Security
- is_admin() is SECURITY DEFINER so it reads profiles without recursive RLS.
- Prizes, pack_categories, and promotions get admin-only INSERT/UPDATE/DELETE
  policies on top of the existing public read.
- add_funds is authenticated-only, single-call cap of $500.
*/

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true);
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

DROP POLICY IF EXISTS "Admin manages prizes" ON prizes;
CREATE POLICY "Admin manages prizes" ON prizes
FOR ALL TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admin manages categories" ON pack_categories;
CREATE POLICY "Admin manages categories" ON pack_categories
FOR ALL TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admin manages promotions" ON promotions;
CREATE POLICY "Admin manages promotions" ON promotions
FOR ALL TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

CREATE OR REPLACE FUNCTION add_funds(p_amount numeric)
RETURNS numeric AS $$
DECLARE
  new_balance numeric(10,2);
BEGIN
  IF p_amount <= 0 OR p_amount > 500 THEN
    RAISE EXCEPTION 'Deposit must be between $0.01 and $500.00';
  END IF;

  UPDATE profiles SET balance = balance + p_amount
  WHERE id = auth.uid()
  RETURNING balance INTO new_balance;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  INSERT INTO transactions (user_id, type, amount, description)
  VALUES (auth.uid(), 'deposit', p_amount, 'Wallet deposit');

  RETURN new_balance;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

REVOKE EXECUTE ON FUNCTION add_funds(numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION add_funds(numeric) TO authenticated;

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, balance, is_admin)
  VALUES (
    NEW.id,
    'golfer_' || substr(replace(NEW.id::text, '-', ''), 1, 8),
    250.00,
    NEW.email LIKE 'admin%'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
