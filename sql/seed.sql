insert into services (id, name, category, description, duration_minutes, starting_price_cents)
values
  ('svc_001', 'Dental Cleaning', 'dental', 'Routine cleaning benchmark service.', 45, 9000),
  ('svc_002', 'Consultation', 'general', 'Initial consultation benchmark service.', 30, 7000)
on conflict (id) do nothing;

insert into providers (id, name, specialty, rating, location)
values
  ('prov_001', 'Dr. Morgan Lee', 'Dental', 4.8, 'Downtown'),
  ('prov_002', 'Dr. Avery Patel', 'General', 4.7, 'Northside')
on conflict (id) do nothing;

insert into provider_services (id, provider_id, service_id)
values
  ('ps_001', 'prov_001', 'svc_001'),
  ('ps_002', 'prov_002', 'svc_002')
on conflict (id) do nothing;
