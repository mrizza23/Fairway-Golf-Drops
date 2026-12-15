/*
# Fairway Drops — secure RPCs

1. Purpose
Server-side functions that own ALL money and prize movement. The frontend
never decrements balances or inventories directly.

2. Functions
- `handle_new_user()` — trigger on auth.users: creates a `profiles` row with
  username derived from email and $250 demo balance.
- `purchase_pack(category_id)` — atomic: checks balance, debits wallet,
  records the transaction, creates an unopened purchase row. Row-locked to
  prevent double-spend races.
- `open_pack(purchase_id)` — the core allocation engine. In one transaction
  it: verifies the pack belongs to the caller and is unopened; row-locks the
  pack (prevents double-open races); randomly draws a weighted prize from
  prizes that still have inventory (weight = remaining_qty); decrements the
  inventory atomically with a WHERE remaining_qty > 0 guard; snapshots the
  prize into won_prizes; marks the purchase opened. Returns the full prize
  details for the reveal animation.
- `redeem_prize(prize_id)` — collects a won prize into fulfillment
  (pending -> processing). Requires shipping info on file.
- `get_profile()` — returns the caller's profile, creating it if missing
  (self-heals for users created before the trigger existed).

3. Security
- All functions are SECURITY DEFINER with a locked search_path.
- `open_pack` and `redeem_prize` verify ownership via auth.uid() inside the
  function body, not via grants.
- EXECUTE is revoked from PUBLIC/anon and granted only to authenticated.
- The random draw uses random() server-side; the client never picks prizes.
- Double-open protection: SELECT ... FOR UPDATE on the purchase row; a
  second call raises a user-friendly error.
*/

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, balance)
  VALUES (
    NEW.id,
    'golfer_' || substr(replace(NEW.id::text, '-', ''), 1, 8),
    250.00
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE OR REPLACE FUNCTION get_profile()
RETURNS profiles AS $$
DECLARE
  p profiles;
BEGIN
  SELECT * INTO p FROM profiles WHERE id = auth.uid();
  IF NOT FOUND THEN
    INSERT INTO profiles (id, username)
    VALUES (auth.uid(), 'golfer_' || substr(replace(auth.uid()::text, '-', ''), 1, 8))
    RETURNING * INTO p;
  END IF;
  RETURN p;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION purchase_pack(p_category_id uuid)
RETURNS purchases AS $$
DECLARE
  new_purchase purchases;
  cat_price numeric(10,2);
  user_balance numeric(10,2);
BEGIN
  SELECT price INTO cat_price FROM pack_categories WHERE id = p_category_id AND active = true;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pack category not found or inactive';
  END IF;

  SELECT balance INTO user_balance FROM profiles WHERE id = auth.uid() FOR UPDATE;
  IF user_balance < cat_price THEN
    RAISE EXCEPTION 'Insufficient balance. Please add funds to your wallet.';
  END IF;

  UPDATE profiles SET balance = balance - cat_price WHERE id = auth.uid();

  INSERT INTO transactions (user_id, type, amount, description)
  VALUES (auth.uid(), 'purchase', -cat_price, 'Purchased mystery pack');

  INSERT INTO purchases (user_id, category_id, price)
  VALUES (auth.uid(), p_category_id, cat_price)
  RETURNING * INTO new_purchase;

  RETURN new_purchase;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION open_pack(p_purchase_id uuid)
RETURNS json AS $$
DECLARE
  v_purchase purchases;
  v_prize prizes;
  v_won won_prizes;
  v_pool_size int;
BEGIN
  SELECT * INTO v_purchase FROM purchases
  WHERE id = p_purchase_id AND user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pack not found';
  END IF;
  IF v_purchase.status = 'opened' THEN
    RAISE EXCEPTION 'This pack has already been opened';
  end if;

  SELECT count(*) INTO v_pool_size
  FROM prizes
  WHERE category_id = v_purchase.category_id AND remaining_qty > 0;
  IF v_pool_size = 0 THEN
    RAISE EXCEPTION 'This pack is sold out — no prizes remain in the pool';
  END IF;

  SELECT * INTO v_prize FROM prizes
  WHERE category_id = v_purchase.category_id AND remaining_qty > 0
  ORDER BY random() * remaining_qty DESC
  LIMIT 1;

  UPDATE prizes
  SET remaining_qty = remaining_qty - 1
  WHERE id = v_prize.id AND remaining_qty > 0;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Prize was just claimed — please try again';
  END IF;

  UPDATE purchases SET status = 'opened', opened_at = now()
  WHERE id = p_purchase_id;

  INSERT INTO won_prizes (user_id, purchase_id, prize_id, name, brand, retail_value, image_url, tier)
  VALUES (auth.uid(), p_purchase_id, v_prize.id, v_prize.name, v_prize.brand, v_prize.retail_value, v_prize.image_url, v_prize.tier)
  RETURNING * INTO v_won;

  RETURN json_build_object(
    'won_prize_id', v_won.id,
    'name', v_prize.name,
    'brand', v_prize.brand,
    'retail_value', v_prize.retail_value,
    'image_url', v_prize.image_url,
    'tier', v_prize.tier
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION redeem_prize(p_won_prize_id uuid)
RETURNS void AS $$
DECLARE
  v_prize won_prizes;
BEGIN
  SELECT * INTO v_prize FROM won_prizes
  WHERE id = p_won_prize_id AND user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Prize not found';
  END IF;
  IF v_prize.shipment_status != 'pending' THEN
    RAISE EXCEPTION 'This prize has already been redeemed';
  END IF;

  UPDATE profiles
  SET shipping_name = COALESCE(shipping_name, shipping_name),
      shipping_line1 = COALESCE(shipping_line1, shipping_line1)
  WHERE id = auth.uid();

  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
      AND shipping_name IS NOT NULL AND shipping_line1 IS NOT NULL
      AND shipping_city IS NOT NULL AND shipping_zip IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Please add your shipping address before redeeming';
  END IF;

  UPDATE won_prizes
  SET shipment_status = 'processing'
  WHERE id = p_won_prize_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

REVOKE EXECUTE ON FUNCTION get_profile() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION purchase_pack(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION open_pack(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION redeem_prize(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION purchase_pack(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION open_pack(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION redeem_prize(uuid) TO authenticated;
