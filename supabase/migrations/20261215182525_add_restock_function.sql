/*
# Fairway Drops — restock helper

1. Purpose
Adds `restock_category(category_id)` for the admin panel: resets
remaining_qty back to total_qty for every prize in a category.

2. Security
- SECURITY DEFINER, checks is_admin() inside the body.
- EXECUTE granted to authenticated only (further gated by the is_admin check).
*/

CREATE OR REPLACE FUNCTION restock_category(p_category_id uuid)
RETURNS void AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;
  UPDATE prizes SET remaining_qty = total_qty WHERE category_id = p_category_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

REVOKE EXECUTE ON FUNCTION restock_category(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION restock_category(uuid) TO authenticated;
