-- Demo data for Residencial Torre del Parque.
-- This file creates deterministic Auth users for the demo. If your Supabase
-- project disallows direct writes to auth.users, create users manually in
-- Authentication > Users and replace the UUIDs below before running the public
-- data inserts.
--
-- Admin demo: admin@torreparque.demo / Demo12345!
-- Owner demo: marcela.diaz@example.com / Demo12345!

create extension if not exists pgcrypto;

do $$
declare
  demo_user record;
begin
  for demo_user in
    select *
    from (
      values
        ('11111111-1111-4111-8111-111111111111'::uuid, 'admin@torreparque.demo', 'Carolina Mendez'),
        ('22222222-2222-4222-8222-222222222222'::uuid, 'sofia.calderon@example.com', 'Sofia Calderon'),
        ('33333333-3333-4333-8333-333333333333'::uuid, 'ricardo.vega@example.com', 'Ricardo Vega'),
        ('44444444-4444-4444-8444-444444444444'::uuid, 'elena.wong@example.com', 'Elena Wong'),
        ('55555555-5555-4555-8555-555555555555'::uuid, 'marcela.diaz@example.com', 'Marcela Diaz'),
        ('66666666-6666-4666-8666-666666666666'::uuid, 'luis.herrera@example.com', 'Luis Herrera'),
        ('77777777-7777-4777-8777-777777777777'::uuid, 'andres.nunez@example.com', 'Andres Nunez'),
        ('88888888-8888-4888-8888-888888888888'::uuid, 'valeria.santos@example.com', 'Valeria Santos'),
        ('99999999-9999-4999-8999-999999999999'::uuid, 'felipe.gomez@example.com', 'Felipe Gomez'),
        ('12121212-1212-4121-8121-121212121212'::uuid, 'teresa.lim@example.com', 'Teresa Lim')
    ) as users(id, email, full_name)
  loop
  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  )
  values (
    '00000000-0000-0000-0000-000000000000',
    demo_user.id,
    'authenticated',
    'authenticated',
    demo_user.email,
    crypt('Demo12345!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', demo_user.full_name),
    now(),
    now()
  )
  on conflict (id) do update
  set email = excluded.email,
      encrypted_password = excluded.encrypted_password,
      email_confirmed_at = excluded.email_confirmed_at,
      updated_at = now();

  insert into auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  )
  values (
    gen_random_uuid(),
    demo_user.id,
    demo_user.id::text,
    jsonb_build_object('sub', demo_user.id::text, 'email', demo_user.email),
    'email',
    now(),
    now(),
    now()
  )
  on conflict (provider, provider_id) do nothing;
  end loop;
end $$;

with ids as (
  select
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid as building_id,
    '11111111-1111-4111-8111-111111111111'::uuid as admin_id,
    '22222222-2222-4222-8222-222222222222'::uuid as sofia_id,
    '33333333-3333-4333-8333-333333333333'::uuid as ricardo_id,
    '44444444-4444-4444-8444-444444444444'::uuid as elena_id,
    '66666666-6666-4666-8666-666666666666'::uuid as luis_id,
    '55555555-5555-4555-8555-555555555555'::uuid as marcela_id,
    '77777777-7777-4777-8777-777777777777'::uuid as andres_id,
    '88888888-8888-4888-8888-888888888888'::uuid as valeria_id,
    '99999999-9999-4999-8999-999999999999'::uuid as felipe_id,
    '12121212-1212-4121-8121-121212121212'::uuid as teresa_id
)
insert into public.buildings (id, name, address, currency)
select building_id, 'Residencial Torre del Parque', 'Via Espana, Ciudad de Panama', 'USD'
from ids
on conflict (id) do update
set name = excluded.name,
    address = excluded.address,
    currency = excluded.currency;

with ids as (
  select
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid as building_id,
    '11111111-1111-4111-8111-111111111111'::uuid as admin_id,
    '22222222-2222-4222-8222-222222222222'::uuid as sofia_id,
    '33333333-3333-4333-8333-333333333333'::uuid as ricardo_id,
    '44444444-4444-4444-8444-444444444444'::uuid as elena_id,
    '66666666-6666-4666-8666-666666666666'::uuid as luis_id,
    '55555555-5555-4555-8555-555555555555'::uuid as marcela_id,
    '77777777-7777-4777-8777-777777777777'::uuid as andres_id,
    '88888888-8888-4888-8888-888888888888'::uuid as valeria_id,
    '99999999-9999-4999-8999-999999999999'::uuid as felipe_id,
    '12121212-1212-4121-8121-121212121212'::uuid as teresa_id
)
insert into public.profiles (id, building_id, role, full_name, email, phone)
select admin_id, building_id, 'admin', 'Carolina Mendez', 'admin@torreparque.demo', '+507 6000-0101' from ids
union all select sofia_id, building_id, 'owner', 'Sofia Calderon', 'sofia.calderon@example.com', '+507 6000-1420' from ids
union all select ricardo_id, building_id, 'owner', 'Ricardo Vega', 'ricardo.vega@example.com', '+507 6000-2281' from ids
union all select elena_id, building_id, 'owner', 'Elena Wong', 'elena.wong@example.com', '+507 6000-5930' from ids
union all select luis_id, building_id, 'owner', 'Luis Herrera', 'luis.herrera@example.com', '+507 6000-7740' from ids
union all select marcela_id, building_id, 'owner', 'Marcela Diaz', 'marcela.diaz@example.com', '+507 6000-3102' from ids
union all select andres_id, building_id, 'owner', 'Andres Nunez', 'andres.nunez@example.com', '+507 6000-9182' from ids
union all select valeria_id, building_id, 'owner', 'Valeria Santos', 'valeria.santos@example.com', '+507 6000-1188' from ids
union all select felipe_id, building_id, 'owner', 'Felipe Gomez', 'felipe.gomez@example.com', '+507 6000-6715' from ids
union all select teresa_id, building_id, 'owner', 'Teresa Lim', 'teresa.lim@example.com', '+507 6000-4419' from ids
on conflict (id) do update
set full_name = excluded.full_name,
    email = excluded.email,
    phone = excluded.phone;

with ids as (
  select 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid as building_id
)
insert into public.units (id, building_id, owner_id, code, floor, monthly_fee)
values
  ('4b4b4b4b-4b4b-44b4-8b4b-4b4b4b4b4b4b', (select building_id from ids), '22222222-2222-4222-8222-222222222222', 'Apto 4B', '4', 145),
  ('2a2a2a2a-2a2a-42a2-8a2a-2a2a2a2a2a2a', (select building_id from ids), '33333333-3333-4333-8333-333333333333', 'Apto 2A', '2', 125),
  ('5c5c5c5c-5c5c-45c5-8c5c-5c5c5c5c5c5c', (select building_id from ids), '44444444-4444-4444-8444-444444444444', 'Apto 5C', '5', 185),
  ('3a3a3a3a-3a3a-43a3-8a3a-3a3a3a3a3a3a', (select building_id from ids), '66666666-6666-4666-8666-666666666666', 'Apto 3A', '3', 95),
  ('1b1b1b1b-1b1b-41b1-8b1b-1b1b1b1b1b1b', (select building_id from ids), '55555555-5555-4555-8555-555555555555', 'Apto 1B', '1', 130),
  ('6a6a6a6a-6a6a-46a6-8a6a-6a6a6a6a6a6a', (select building_id from ids), '77777777-7777-4777-8777-777777777777', 'Apto 6A', '6', 150),
  ('7d7d7d7d-7d7d-47d7-8d7d-7d7d7d7d7d7d', (select building_id from ids), '88888888-8888-4888-8888-888888888888', 'Apto 7D', '7', 160),
  ('8b8b8b8b-8b8b-48b8-8b8b-8b8b8b8b8b8b', (select building_id from ids), '99999999-9999-4999-8999-999999999999', 'Apto 8B', '8', 175),
  ('9a9a9a9a-9a9a-49a9-8a9a-9a9a9a9a9a9a', (select building_id from ids), '12121212-1212-4121-8121-121212121212', 'Apto 9A', '9', 200)
on conflict (building_id, code) do update
set owner_id = excluded.owner_id,
    monthly_fee = excluded.monthly_fee;

insert into public.charges (id, building_id, unit_id, type, title, description, amount, due_date, period_month, created_by)
values
  ('01010101-0101-4101-8101-010101010101', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '4b4b4b4b-4b4b-44b4-8b4b-4b4b4b4b4b4b', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 145, '2026-06-05', '2026-06-01', '11111111-1111-4111-8111-111111111111'),
  ('02020202-0202-4202-8202-020202020202', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '2a2a2a2a-2a2a-42a2-8a2a-2a2a2a2a2a2a', 'arrears', 'Mora acumulada abril y mayo', 'Saldo pendiente de meses anteriores.', 250, '2026-05-31', null, '11111111-1111-4111-8111-111111111111'),
  ('03030303-0303-4303-8303-030303030303', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '2a2a2a2a-2a2a-42a2-8a2a-2a2a2a2a2a2a', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 125, '2026-06-05', '2026-06-01', '11111111-1111-4111-8111-111111111111'),
  ('04040404-0404-4404-8404-040404040404', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '5c5c5c5c-5c5c-45c5-8c5c-5c5c5c5c5c5c', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 185, '2026-06-05', '2026-06-01', '11111111-1111-4111-8111-111111111111'),
  ('05050505-0505-4505-8505-050505050505', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '5c5c5c5c-5c5c-45c5-8c5c-5c5c5c5c5c5c', 'special_assessment', 'Reparacion de fachada', 'Cuota extraordinaria aprobada en asamblea.', 280, '2026-06-20', null, '11111111-1111-4111-8111-111111111111'),
  ('06060606-0606-4606-8606-060606060606', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '3a3a3a3a-3a3a-43a3-8a3a-3a3a3a3a3a3a', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 95, '2026-06-05', '2026-06-01', '11111111-1111-4111-8111-111111111111'),
  ('07070707-0707-4707-8707-070707070707', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '3a3a3a3a-3a3a-43a3-8a3a-3a3a3a3a3a3a', 'fine', 'Multa por ruido fuera de horario', 'Reporte de seguridad del 2 de junio.', 75, '2026-06-12', null, '11111111-1111-4111-8111-111111111111'),
  ('08080808-0808-4808-8808-080808080808', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '1b1b1b1b-1b1b-41b1-8b1b-1b1b1b1b1b1b', 'arrears', 'Saldo pendiente mayo', 'Mantenimiento pendiente de mayo.', 130, '2026-05-05', null, '11111111-1111-4111-8111-111111111111'),
  ('09090909-0909-4909-8909-090909090909', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '1b1b1b1b-1b1b-41b1-8b1b-1b1b1b1b1b1b', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 130, '2026-06-05', '2026-06-01', '11111111-1111-4111-8111-111111111111'),
  ('10101010-1010-4101-8101-101010101010', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '6a6a6a6a-6a6a-46a6-8a6a-6a6a6a6a6a6a', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 150, '2026-06-05', '2026-06-01', '11111111-1111-4111-8111-111111111111'),
  ('11101010-1010-4101-8101-101010101011', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '7d7d7d7d-7d7d-47d7-8d7d-7d7d7d7d7d7d', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 160, '2026-06-05', '2026-06-01', '11111111-1111-4111-8111-111111111111'),
  ('12101010-1010-4101-8101-101010101012', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '8b8b8b8b-8b8b-48b8-8b8b-8b8b8b8b8b8b', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 175, '2026-06-05', '2026-06-01', '11111111-1111-4111-8111-111111111111'),
  ('13101010-1010-4101-8101-101010101013', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '9a9a9a9a-9a9a-49a9-8a9a-9a9a9a9a9a9a', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 200, '2026-06-05', '2026-06-01', '11111111-1111-4111-8111-111111111111')
on conflict (id) do nothing;

insert into public.payments (id, building_id, unit_id, submitted_by, amount, receipt_path, receipt_mime_type, status, submitted_at, reviewed_by, reviewed_at)
values
  ('aaaaaaaa-0001-4001-8001-aaaaaaaa0001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '4b4b4b4b-4b4b-44b4-8b4b-4b4b4b4b4b4b', '22222222-2222-4222-8222-222222222222', 145, null, null, 'approved', '2026-06-04 15:20:00+00', '11111111-1111-4111-8111-111111111111', '2026-06-04 16:00:00+00'),
  ('aaaaaaaa-0002-4002-8002-aaaaaaaa0002', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '6a6a6a6a-6a6a-46a6-8a6a-6a6a6a6a6a6a', '77777777-7777-4777-8777-777777777777', 150, null, null, 'approved', '2026-06-06 16:10:00+00', '11111111-1111-4111-8111-111111111111', '2026-06-06 18:00:00+00'),
  ('aaaaaaaa-0003-4003-8003-aaaaaaaa0003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '8b8b8b8b-8b8b-48b8-8b8b-8b8b8b8b8b8b', '99999999-9999-4999-8999-999999999999', 100, null, null, 'approved', '2026-06-07 18:00:00+00', '11111111-1111-4111-8111-111111111111', '2026-06-07 19:00:00+00'),
  ('aaaaaaaa-0004-4004-8004-aaaaaaaa0004', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '1b1b1b1b-1b1b-41b1-8b1b-1b1b1b1b1b1b', '55555555-5555-4555-8555-555555555555', 130, null, null, 'pending', '2026-06-10 14:35:00+00', null, null)
on conflict (id) do nothing;

insert into public.payment_allocations (id, payment_id, charge_id, amount)
values
  ('bbbbbbbb-0001-4001-8001-bbbbbbbb0001', 'aaaaaaaa-0001-4001-8001-aaaaaaaa0001', '01010101-0101-4101-8101-010101010101', 145),
  ('bbbbbbbb-0002-4002-8002-bbbbbbbb0002', 'aaaaaaaa-0002-4002-8002-aaaaaaaa0002', '10101010-1010-4101-8101-101010101010', 150),
  ('bbbbbbbb-0003-4003-8003-bbbbbbbb0003', 'aaaaaaaa-0003-4003-8003-aaaaaaaa0003', '12101010-1010-4101-8101-101010101012', 100)
on conflict (id) do nothing;

insert into public.announcements (id, building_id, title, body, published_at, created_by)
values
  ('cccccccc-0001-4001-8001-cccccccc0001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Mantenimiento del ascensor este viernes', 'El ascensor principal estara fuera de servicio de 9:00 a.m. a 12:00 p.m. por mantenimiento preventivo.', '2026-06-12 13:00:00+00', '11111111-1111-4111-8111-111111111111'),
  ('cccccccc-0002-4002-8002-cccccccc0002', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Fumigacion mensual de areas comunes', 'La fumigacion de pasillos y lobby se realizara el sabado 20 de junio a partir de las 8:00 a.m.', '2026-06-08 15:30:00+00', '11111111-1111-4111-8111-111111111111'),
  ('cccccccc-0003-4003-8003-cccccccc0003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Recordatorio de asamblea ordinaria', 'La proxima asamblea se celebrara en el salon social. Se revisara presupuesto y avance de la fachada.', '2026-06-01 20:00:00+00', '11111111-1111-4111-8111-111111111111')
on conflict (id) do update
set title = excluded.title,
    body = excluded.body,
    published_at = excluded.published_at;
