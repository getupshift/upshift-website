-- =============================================================================
-- UPSHIFT Digital Agency Platform — Migration 0003: Security Hardening
-- Revokes public/anon RPC execution of SECURITY DEFINER helper functions.
-- =============================================================================

revoke execute on function public.has_permission(text) from public, anon;
revoke execute on function public.is_project_member(uuid) from public, anon;
revoke execute on function public.prevent_profile_privilege_escalation() from public, anon, authenticated;
grant execute on function public.has_permission(text) to authenticated;
grant execute on function public.is_project_member(uuid) to authenticated;
