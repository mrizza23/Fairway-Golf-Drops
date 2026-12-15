/*
# Fairway Drops — seed five pack categories and prize pools

1. Purpose
Seeds the storefront with the five mystery-pack categories and a realistic
demo prize pool for each: real golf brands, real products, retail values,
reveal tiers, and inventory quantities. Remaining inventory drives the odds
users see before purchase.

2. Data
- 5 pack categories: Golf Ball Drops ($14.99), Golf Apparel Drops ($29.99),
  Golf Shoe Drops ($49.99), Golf Club Drops ($99.99), Ultimate Golf Drops
  ($249.99).
- Prize pools: 8-10 prizes per category spanning standard/premium/ultra
  tiers, matching real product lines (Pro V1, TP5, Chrome Tour, Z-Star,
  Nike/Adidas/FootJoy/Peter Millar apparel, ECCO/G/FORE shoes, drivers,
  putters, iron sets, launch monitors, resort experiences).
- 3 storefront promotions.

3. Notes
- All inserts reference categories by slug (stable), so re-running never
  duplicates. Quantities are demo inventory the owner can edit in admin.
- remaining_qty starts equal to total_qty.
*/

INSERT INTO pack_categories (slug, name, tagline, description, price, level, hero_image, card_image, accent, sort_order)
VALUES
('golf-ball-drops', 'Golf Ball Drops', 'Premium spheres, every sleeve a winner', 'Entry-level mystery packs packed with premium golf balls. Every pack contains at least one sleeve of tour-grade balls — hit the jackpot with full dozen boxes of Pro V1s, TP5s, and Chrome Tours.', 14.99, 1,
'https://images.pexels.com/photos/6573695/pexels-photo-6573695.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
'https://images.pexels.com/photos/6573692/pexels-photo-6573692.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'emerald', 1),
('golf-apparel-drops', 'Golf Apparel Drops', 'Dress like a tour pro', 'Premium golf clothing from the brands the pros wear. Polos, quarter-zips, outerwear, hats, and accessories from Nike Golf, Adidas, FootJoy, Peter Millar, and more.', 29.99, 2,
'https://images.pexels.com/photos/6256848/pexels-photo-6256848.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
'https://images.pexels.com/photos/9366473/pexels-photo-9366473.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'amber', 2),
('golf-shoe-drops', 'Golf Shoe Drops', 'Step up your game', 'Tour-grade golf footwear. From classic FootJoy Tour Alphas to statement G/FORE kicks — every pack scores you a pair of premium golf shoes.', 49.99, 3,
'https://images.pexels.com/photos/32031156/pexels-photo-32031156.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
'https://images.pexels.com/photos/9366482/pexels-photo-9366482.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'sky', 3),
('golf-club-drops', 'Golf Club Drops', 'One club. One shot at greatness', 'Individual premium golf clubs — drivers, woods, hybrids, irons, wedges, and putters from Titleist, TaylorMade, Callaway, PING, Cobra, and Mizuno.', 99.99, 4,
'https://images.pexels.com/photos/9207742/pexels-photo-9207742.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
'https://images.pexels.com/photos/6573707/pexels-photo-6573707.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'stone', 4),
('ultimate-golf-drops', 'Ultimate Golf Drops', 'The whole game. In one pack.', 'High-stakes packs with life-changing prizes: complete iron sets, full bags, launch monitors, luxury golf experiences, and destination golf trips.', 249.99, 5,
'https://images.pexels.com/photos/8332582/pexels-photo-8332582.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
'https://images.pexels.com/photos/6572954/pexels-photo-6572954.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'gold', 5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prizes (category_id, name, brand, retail_value, image_url, tier, total_qty, remaining_qty)
SELECT c.id, v.name, v.brand, v.retail_value, v.image_url, v.tier, v.qty, v.qty
FROM pack_categories c
JOIN (VALUES
  -- LEVEL 1: GOLF BALLS
  ('golf-ball-drops', 'Pro V1 Dozen Box', 'Titleist', 54.99, 'https://images.pexels.com/photos/6573695/pexels-photo-6573695.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 12),
  ('golf-ball-drops', 'Pro V1x Dozen Box', 'Titleist', 54.99, 'https://images.pexels.com/photos/6573692/pexels-photo-6573692.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 12),
  ('golf-ball-drops', 'TP5x Dozen Box', 'TaylorMade', 49.99, 'https://images.pexels.com/photos/15877132/pexels-photo-15877132.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 20),
  ('golf-ball-drops', 'Chrome Tour Dozen Box', 'Callaway', 49.99, 'https://images.pexels.com/photos/6572975/pexels-photo-6572975.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 20),
  ('golf-ball-drops', 'Z-Star Diamond Dozen', 'Srixon', 44.99, 'https://images.pexels.com/photos/6572970/pexels-photo-6572970.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 20),
  ('golf-ball-drops', 'Pro V1 Sleeve (3 balls)', 'Titleist', 16.99, 'https://images.pexels.com/photos/6572981/pexels-photo-6572981.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 60),
  ('golf-ball-drops', 'TP5 Sleeve (3 balls)', 'TaylorMade', 14.99, 'https://images.pexels.com/photos/6573692/pexels-photo-6573692.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 60),
  ('golf-ball-drops', 'Chrome Soft Sleeve', 'Callaway', 14.99, 'https://images.pexels.com/photos/15877132/pexels-photo-15877132.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 60),
  ('golf-ball-drops', 'Tour Ball 3-Pack', 'Bridgestone', 12.99, 'https://images.pexels.com/photos/6572975/pexels-photo-6572975.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 80),
  ('golf-ball-drops', 'Q-Star Tour Sleeve', 'Srixon', 12.99, 'https://images.pexels.com/photos/6573695/pexels-photo-6573695.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 80)
) AS v(slug, name, brand, retail_value, image_url, tier, qty)
ON v.slug = c.slug
WHERE NOT EXISTS (
  SELECT 1 FROM prizes p WHERE p.category_id = c.id AND p.name = v.name
);

INSERT INTO prizes (category_id, name, brand, retail_value, image_url, tier, total_qty, remaining_qty)
SELECT c.id, v.name, v.brand, v.retail_value, v.image_url, v.tier, v.qty, v.qty
FROM pack_categories c
JOIN (VALUES
  -- LEVEL 2: APPAREL
  ('golf-apparel-drops', 'Tour Performance Polo', 'Peter Millar', 98.00, 'https://images.pexels.com/photos/6256848/pexels-photo-6256848.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 8),
  ('golf-apparel-drops', 'Dri-FIT Victory Polo', 'Nike Golf', 75.00, 'https://images.pexels.com/photos/9366473/pexels-photo-9366473.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 15),
  ('golf-apparel-drops', 'Ult365 Quarter-Zip', 'Adidas Golf', 90.00, 'https://images.pexels.com/photos/6256598/pexels-photo-6256598.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 15),
  ('golf-apparel-drops', 'FSU Wordmark Pullover', 'FootJoy', 110.00, 'https://images.pexels.com/photos/1325709/pexels-photo-1325709.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 12),
  ('golf-apparel-drops', 'The Addisson Hoodie', 'Lululemon', 118.00, 'https://images.pexels.com/photos/9366580/pexels-photo-9366580.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 6),
  ('golf-apparel-drops', 'Crown Crafted Cap', 'TravisMathew', 42.00, 'https://images.pexels.com/photos/9366564/pexels-photo-9366564.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 40),
  ('golf-apparel-drops', 'Performance Tech Polo', 'Nike Golf', 65.00, 'https://images.pexels.com/photos/6256848/pexels-photo-6256848.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 40),
  ('golf-apparel-drops', 'Ult365 Tour Polo', 'Adidas Golf', 70.00, 'https://images.pexels.com/photos/9366473/pexels-photo-9366473.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 40),
  ('golf-apparel-drops', 'Stretch Tech Shorts', 'Peter Millar', 88.00, 'https://images.pexels.com/photos/6256598/pexels-photo-6256598.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 25),
  ('golf-apparel-drops', 'FJ Tour Bundle (Hat + Belt)', 'FootJoy', 55.00, 'https://images.pexels.com/photos/1325709/pexels-photo-1325709.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 30)
) AS v(slug, name, brand, retail_value, image_url, tier, qty)
ON v.slug = c.slug
WHERE NOT EXISTS (
  SELECT 1 FROM prizes p WHERE p.category_id = c.id AND p.name = v.name
);

INSERT INTO prizes (category_id, name, brand, retail_value, image_url, tier, total_qty, remaining_qty)
SELECT c.id, v.name, v.brand, v.retail_value, v.image_url, v.tier, v.qty, v.qty
FROM pack_categories c
JOIN (VALUES
  -- LEVEL 3: SHOES
  ('golf-shoe-drops', 'Tour Alpha 2.0', 'FootJoy', 199.99, 'https://images.pexels.com/photos/32031156/pexels-photo-32031156.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 6),
  ('golf-shoe-drops', 'Air Jordan 1 Golf', 'Jordan Golf', 179.99, 'https://images.pexels.com/photos/9366482/pexels-photo-9366482.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 6),
  ('golf-shoe-drops', 'Biom G5 Spiked', 'ECCO', 189.99, 'https://images.pexels.com/photos/32031151/pexels-photo-32031151.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 10),
  ('golf-shoe-drops', 'ZG23 Motion', 'Nike Golf', 154.99, 'https://images.pexels.com/photos/54122/pexels-photo-54122.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 12),
  ('golf-shoe-drops', 'ZG23', 'Nike Golf', 134.99, 'https://images.pexels.com/photos/6256840/pexels-photo-6256840.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 12),
  ('golf-shoe-drops', 'Tour360 24', 'Adidas Golf', 159.99, 'https://images.pexels.com/photos/5928401/pexels-photo-5928401.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 12),
  ('golf-shoe-drops', 'Morocco Spikeless', 'G/FORE', 165.00, 'https://images.pexels.com/photos/9366482/pexels-photo-9366482.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 10),
  ('golf-shoe-drops', 'FJ Fuel Sport', 'FootJoy', 129.99, 'https://images.pexels.com/photos/32031156/pexels-photo-32031156.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 20),
  ('golf-shoe-drops', 'Ignite Blaze Sport', 'FootJoy', 119.99, 'https://images.pexels.com/photos/32031151/pexels-photo-32031151.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 20),
  ('golf-shoe-drops', 'S2G Spikeless', 'Adidas Golf', 109.99, 'https://images.pexels.com/photos/54122/pexels-photo-54122.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 25)
) AS v(slug, name, brand, retail_value, image_url, tier, qty)
ON v.slug = c.slug
WHERE NOT EXISTS (
  SELECT 1 FROM prizes p WHERE p.category_id = c.id AND p.name = v.name
);

INSERT INTO prizes (category_id, name, brand, retail_value, image_url, tier, total_qty, remaining_qty)
SELECT c.id, v.name, v.brand, v.retail_value, v.image_url, v.tier, v.qty, v.qty
FROM pack_categories c
JOIN (VALUES
  -- LEVEL 4: CLUBS
  ('golf-club-drops', 'GT3 Driver', 'Titleist', 599.00, 'https://images.pexels.com/photos/9207742/pexels-photo-9207742.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 2),
  ('golf-club-drops', 'Qi10 Max Driver', 'TaylorMade', 599.00, 'https://images.pexels.com/photos/6573707/pexels-photo-6573707.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 2),
  ('golf-club-drops', 'Ai Smoke Max Driver', 'Callaway', 549.00, 'https://images.pexels.com/photos/6573710/pexels-photo-6573710.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 4),
  ('golf-club-drops', 'G430 Max 10K Driver', 'PING', 549.00, 'https://images.pexels.com/photos/9207756/pexels-photo-9207756.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 4),
  ('golf-club-drops', 'Stealth 2 Fairway Wood', 'TaylorMade', 329.00, 'https://images.pexels.com/photos/6573707/pexels-photo-6573707.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 6),
  ('golf-club-drops', 'PTx Max Hybrid', 'Cobra', 249.00, 'https://images.pexels.com/photos/9207756/pexels-photo-9207756.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 10),
  ('golf-club-drops', 'JPX 923 Iron (Single)', 'Mizuno', 165.00, 'https://images.pexels.com/photos/6573710/pexels-photo-6573710.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 15),
  ('golf-club-drops', 'RTX 6 ZipCore Wedge', 'Cleveland', 179.00, 'https://images.pexels.com/photos/9207742/pexels-photo-9207742.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 15),
  ('golf-club-drops', 'Phantom X 11 Putter', 'Scotty Cameron', 449.00, 'https://images.pexels.com/photos/6572960/pexels-photo-6572960.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 4),
  ('golf-club-drops', 'Spider Tour Putter', 'TaylorMade', 349.00, 'https://images.pexels.com/photos/6572960/pexels-photo-6572960.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 8)
) AS v(slug, name, brand, retail_value, image_url, tier, qty)
ON v.slug = c.slug
WHERE NOT EXISTS (
  SELECT 1 FROM prizes p WHERE p.category_id = c.id AND p.name = v.name
);

INSERT INTO prizes (category_id, name, brand, retail_value, image_url, tier, total_qty, remaining_qty)
SELECT c.id, v.name, v.brand, v.retail_value, v.image_url, v.tier, v.qty, v.qty
FROM pack_categories c
JOIN (VALUES
  -- LEVEL 5: ULTIMATE
  ('ultimate-golf-drops', 'Pinehurst No. 2 Round for Two', 'Fairway Experiences', 2400.00, 'https://images.pexels.com/photos/8332582/pexels-photo-8332582.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 1),
  ('ultimate-golf-drops', 'Kiawah Island Golf Trip (3 nights)', 'Fairway Experiences', 3500.00, 'https://images.pexels.com/photos/4226150/pexels-photo-4226150.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 1),
  ('ultimate-golf-drops', 'Pro-Tech Staff Bag + Full Bag Fitting', 'Fairway Experiences', 1800.00, 'https://images.pexels.com/photos/6572954/pexels-photo-6572954.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 2),
  ('ultimate-golf-drops', 'P770 Iron Set (4-PW)', 'TaylorMade', 1399.00, 'https://images.pexels.com/photos/9207756/pexels-photo-9207756.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 2),
  ('ultimate-golf-drops', 'T100 Iron Set (4-PW)', 'Titleist', 1399.00, 'https://images.pexels.com/photos/6573710/pexels-photo-6573710.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'ultra', 2),
  ('ultimate-golf-drops', 'Bushnell Pro X3+ Launch Monitor', 'Bushnell', 549.99, 'https://images.pexels.com/photos/36103500/pexels-photo-36103500.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 4),
  ('ultimate-golf-drops', 'Rapsodo MLM2Pro Launch Monitor', 'Rapsodo', 699.99, 'https://images.pexels.com/photos/6573707/pexels-photo-6573707.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 3),
  ('ultimate-golf-drops', 'Sumo Hybrid Stand Bag', 'PING', 349.00, 'https://images.pexels.com/photos/6572966/pexels-photo-6572966.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'premium', 5),
  ('ultimate-golf-drops', 'Full Set Rental + Round at Topgolf', 'Fairway Experiences', 250.00, 'https://images.pexels.com/photos/9736758/pexels-photo-9736758.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 8),
  ('ultimate-golf-drops', 'Premium Travel Cover Set', 'Sun Mountain', 299.00, 'https://images.pexels.com/photos/6572954/pexels-photo-6572954.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'standard', 8)
) AS v(slug, name, brand, retail_value, image_url, tier, qty)
ON v.slug = c.slug
WHERE NOT EXISTS (
  SELECT 1 FROM prizes p WHERE p.category_id = c.id AND p.name = v.name
);

INSERT INTO promotions (title, description, code, badge)
SELECT v.title, v.description, v.code, v.badge
FROM (VALUES
  ('First Pack On Us', 'New members get a free Golf Ball Drop with their first deposit.', 'WELCOME', 'New Member'),
  ('Weekend Warrior', '20% bonus value on all Club Drop packs purchased Saturday and Sunday.', 'WARRIOR20', 'Weekend Only'),
  ('Ace Hour', 'Every Ultimate pack opened during Ace Hour earns double loyalty points.', 'ACEHOUR', 'Limited Time')
) AS v(title, description, code, badge)
WHERE NOT EXISTS (SELECT 1 FROM promotions p WHERE p.title = v.title);
