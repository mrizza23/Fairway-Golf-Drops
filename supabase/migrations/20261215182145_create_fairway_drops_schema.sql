/*
# Fairway Drops — core schema

1. Purpose
This migration creates the full data foundation for Fairway Drops, a golf
mystery-pack marketplace: user profiles, the five mystery-pack categories,
the prize pool for each category, user purchases, prizes won by users,
wallet transactions, and storefront promotions.

2. New Tables
- `profiles` — one row per user: username, avatar, wallet balance, shipping
  address, and an admin flag. Linked 1-to-1 with auth.users.
- `pack_categories` — the five mystery-pack types (Golf Ball, Apparel, Shoe,
  Club, Ultimate) with price, imagery, and display order.
- `prizes` — the prize pool per category: name, brand, retail value, image,
  reveal tier (standard/premium/ultra), total quantity and remaining
  quantity. Remaining inventory drives both odds display and allocation.
- `purchases` — one row per pack bought: which category, price paid, and
  whether it has been opened.
- `won_prizes` — one row per revealed prize, snapshotting the prize details
  at reveal time, plus fulfillment status (pending/processing/shipped/delivered).
- `transactions` — wallet ledger: deposits, pack purchases, bonuses.
- `promotions` — promotional banners shown on the storefront.

3. Security
- Row Level Security enabled on every table.
- Storefront tables (pack_categories, prizes, promotions) are publicly
  readable so visitors can browse the store and odds without signing in.
- Owned tables (profiles, purchases, won_prizes, transactions) are scoped to
  the signed-in owner via auth.uid().
- Balance and admin-flag cannot be edited by users: the UPDATE grant on
  profiles excludes `balance` and `is_admin` columns (only server-side
  functions can change them).
- Explicit grants issued for anon/authenticated/service_role as required.

4. Notes
- New users get a $250.00 demo balance by default (no payment provider yet).
- Prize snapshots in won_prizes keep collection history accurate even if a
  prize is later removed from the pool.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  avatar_url text,
  balance numeric(10,2) NOT NULL DEFAULT 250.00,
  shipping_name text,
  shipping_line1 text,
  shipping_line2 text,
  shipping_city text,
  shipping_state text,
  shipping_zip text,
  shipping_country text DEFAULT 'USA',
  is_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pack_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  tagline text,
  description text,
  price numeric(10,2) NOT NULL,
  level int NOT NULL,
  hero_image text,
  card_image text,
  accent text NOT NULL DEFAULT 'emerald',
  active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS prizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES pack_categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  brand text NOT NULL,
  retail_value numeric(10,2) NOT NULL,
  image_url text,
  tier text NOT NULL DEFAULT 'standard' CHECK (tier IN ('standard','premium','ultra')),
  total_qty int NOT NULL DEFAULT 0,
  remaining_qty int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES pack_categories(id),
  price numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'unopened' CHECK (status IN ('unopened','opened')),
  created_at timestamptz NOT NULL DEFAULT now(),
  opened_at timestamptz
);

CREATE TABLE IF NOT EXISTS won_prizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  purchase_id uuid NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
  prize_id uuid REFERENCES prizes(id),
  name text NOT NULL,
  brand text NOT NULL,
  retail_value numeric(10,2) NOT NULL,
  image_url text,
  tier text NOT NULL DEFAULT 'standard',
  shipment_status text NOT NULL DEFAULT 'pending' CHECK (shipment_status IN ('pending','processing','shipped','delivered')),
  tracking_number text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('deposit','purchase','bonus')),
  amount numeric(10,2) NOT NULL,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  code text,
  badge text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_prizes_category ON prizes(category_id);
CREATE INDEX IF NOT EXISTS idx_purchases_user ON purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_won_prizes_user ON won_prizes(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pack_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE won_prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;

-- Storefront: public read
DROP POLICY IF EXISTS "Public can read categories" ON pack_categories;
CREATE POLICY "Public can read categories" ON pack_categories
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read prizes" ON prizes;
CREATE POLICY "Public can read prizes" ON prizes
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read promotions" ON promotions;
CREATE POLICY "Public can read promotions" ON promotions
FOR SELECT TO anon, authenticated USING (true);

-- Profiles: own row only
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile" ON profiles
FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" ON profiles
FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Purchases / prizes won / transactions: owner scoped
DROP POLICY IF EXISTS "Users can read own purchases" ON purchases;
CREATE POLICY "Users can read own purchases" ON purchases
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own purchases" ON purchases;
CREATE POLICY "Users can insert own purchases" ON purchases
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own purchases" ON purchases;
CREATE POLICY "Users can update own purchases" ON purchases
FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own prizes" ON won_prizes;
CREATE POLICY "Users can read own prizes" ON won_prizes
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own prizes" ON won_prizes;
CREATE POLICY "Users can insert own prizes" ON won_prizes
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own transactions" ON transactions;
CREATE POLICY "Users can read own transactions" ON transactions
FOR SELECT TO authenticated USING (auth.uid() = user_id);

GRANT SELECT ON pack_categories, prizes, promotions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE (username, avatar_url, shipping_name, shipping_line1, shipping_line2, shipping_city, shipping_state, shipping_zip, shipping_country) ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON purchases TO authenticated;
GRANT SELECT, INSERT ON won_prizes TO authenticated;
GRANT SELECT ON transactions TO authenticated;
GRANT ALL ON pack_categories, prizes, promotions, purchases, won_prizes, transactions, profiles TO service_role;
