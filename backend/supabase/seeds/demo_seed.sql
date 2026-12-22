-- =============================================================================
-- OPTIONAL DEMO SEED — DO NOT RUN IN PRODUCTION!
-- Every record is explicitly flagged `is_demo = true` or labeled `[DEMO]`.
-- Use only in a disposable development database to preview charts & workflows.
-- =============================================================================

insert into public.leads (
  reference_id, full_name, email, company, required_service,
  budget_range, description, source, status, is_demo
) values
  ('DEMO-001', '[DEMO] Sample Prospect A', 'demo-a@example.invalid', 'Example Retail Co', 'Website Development', '₹1,50,000 – ₹4,00,000 / $2k – $5k', 'Sample development lead record — remove before launch.', 'website_contact', 'new', true),
  ('DEMO-002', '[DEMO] Sample Prospect B', 'demo-b@example.invalid', 'Example Logistics Ltd', 'CRM Development', '₹4,00,000 – ₹10,00,000 / $5k – $12k', 'Sample development lead record — remove before launch.', 'referral', 'qualified', true),
  ('DEMO-003', '[DEMO] Sample Prospect C', 'demo-c@example.invalid', 'Example Health Clinic', 'AI Automation', 'Prefer to discuss', 'Sample development lead record — remove before launch.', 'manual', 'converted', true)
on conflict (reference_id) do nothing;

insert into public.projects (
  name, client_name, category, description, status, priority, progress_pct, is_demo
) values
  ('[DEMO] Internal Pipeline Test Project', 'Example Retail Co', 'Websites', 'Synthetic development project for testing deliverables and timeline UI.', 'in_progress', 'medium', 45, true),
  ('[DEMO] Completed Concept Verification', 'Example Logistics Ltd', 'CRM Development', 'Synthetic completed project to verify convert-to-portfolio workflow.', 'completed', 'high', 100, true);
