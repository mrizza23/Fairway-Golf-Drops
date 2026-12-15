/*
# Tighten SECURITY DEFINER function visibility

1. Purpose
`handle_new_user` is a trigger function that must never be callable through
the API. Revoke EXECUTE from every role. `is_admin` is an internal helper
used by RLS policies; revoke public executability there too.

2. Security
- REVOKES EXECUTE on handle_new_user() and is_admin() from PUBLIC, anon, and
  authenticated. Trigger functions still fire normally because triggers run
  as the function owner, not through the RPC interface.
*/

REVOKE EXECUTE ON FUNCTION handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC, anon, authenticated;
