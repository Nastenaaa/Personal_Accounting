-- =====================================================
-- CLEAN UP
-- =====================================================
-- DROP SCHEMA public CASCADE
-- CREATE SCHEMA public;

TRUNCATE TABLE
  transactions,
  recurring_rules,
  loans,
  household_goals,
  household_members,
  accounts,
  categories,
  households,
  users,
  account_types,
  account_states,
  category_types,
  loan_kinds,
  household_roles
RESTART IDENTITY CASCADE;

-- =====================================================
-- ДОВІДНИКИ
-- =====================================================
insert into category_types(code, name) values
  ('INCOME','Дохід'),
  ('EXPENSE','Витрата'),
  ('TRANSFER','Переказ')
on conflict (code) do nothing;

insert into loan_kinds(code, name) values
  ('DEPOSIT','Депозит'),
  ('CONSUMER_LOAN','Споживчий кредит'),
  ('MORTGAGE','Іпотека')
on conflict (code) do nothing;

insert into account_states(code, name) values
  ('ACTIVE','Активний'),
  ('CLOSED','Закритий'),
  ('FROZEN','Заморожений')
on conflict (code) do nothing;

insert into account_types(code, name) values
  ('CARD','Платіжна картка'),
  ('CASH','Готівка'),
  ('DEPOSIT','Депозитний рахунок'),
  ('BROKER','Брокерський')
on conflict (code) do nothing;

insert into household_roles(code, name) values
  ('OWNER','Власник'),
  ('MEMBER','Учасник'),
  ('VIEWER','Спостерігач')
on conflict (code) do nothing;

-- =====================================================
-- ЗМІННІ
-- =====================================================
do $$
declare
  -- ---------- КОНСТАНТИ (емейли, назви домогосподарств)
  v_email_ivan   text := 'ivan.petrenko@example.com';
  v_email_olena  text := 'olena.koval@example.com';
  v_email_roman  text := 'roman.shevchenko@example.com';
  v_email_maria  text := 'mariia.dyachenko@example.com';
  v_email_mykhailo text := 'mykhailo.bondarenko@example.com';

  v_house_pet    text := 'Родина Петренків';
  v_house_shd    text := 'Господарство Шевченко–Дяченко';

  v_pwd text := '$2a$10$LD9YmfpSqUWfDiKHGjHWFuh9pG8nq3Uc1.rE25bAHg8j8oS/hgrcG'; -- password

  -- ---------- IDs користувачів
  u_ivan   bigint; u_olena  bigint; u_roman  bigint; u_maria bigint; u_mykhailo bigint;

  -- ---------- IDs домогосподарств
  h_pet bigint; h_shd bigint;

  -- ---------- IDs рахунків (аккуратно, імена рахунків банківські, без "(Іван)")
  acc_ivan_mono  bigint;
  acc_ivan_cash  bigint;
  acc_ivan_sav   bigint;
  acc_ivan_brk   bigint;
  acc_ivan_revo  bigint;

  acc_olena_pri  bigint;

  acc_fund_pet   bigint; -- Сімейний фонд (Петренки)
  acc_joint_shd  bigint; -- Спільний рахунок (Шевченко–Дяченко)
  acc_vac_sav    bigint; -- Заощадження на відпустку

  -- ---------- IDs категорій
  cat_salary     bigint;
  cat_freelance  bigint;
  cat_dep_income bigint;
  cat_rent       bigint;
  cat_grocery    bigint;
  cat_transport  bigint;
  cat_util       bigint;
  cat_ent        bigint;
  cat_loan_int   bigint;
  cat_pharmacy   bigint;
  cat_dining     bigint;
  cat_fuel       bigint;
  cat_mortgage   bigint;
  cat_stream     bigint;
  cat_transfer   bigint;

begin
  -- ------ Користувачі (upsert + id)
  insert into users(name, email, password_hash)
  values
    ('Іван Петренко',        v_email_ivan,   v_pwd),
    ('Олена Коваль',         v_email_olena,  v_pwd),
    ('Роман Шевченко',       v_email_roman,  v_pwd),
    ('Марія Дяченко',        v_email_maria,  v_pwd),
    ('Михайло Бондаренко',   v_email_mykhailo, v_pwd)
  on conflict (email) do nothing;

  select id into u_ivan   from users where email = v_email_ivan;
  select id into u_olena  from users where email = v_email_olena;
  select id into u_roman  from users where email = v_email_roman;
  select id into u_maria  from users where email = v_email_maria;
  select id into u_mykhailo from users where email = v_email_mykhailo;

  -- ------ Домогосподарства
  insert into households(name) values (v_house_pet) on conflict do nothing;
  insert into households(name) values (v_house_shd) on conflict do nothing;

  select id into h_pet from households where name = v_house_pet;
  select id into h_shd from households where name = v_house_shd;

  -- ------ Учасники домогосподарств
  insert into household_members(household_id, user_id, role_code) values
    (h_pet, u_ivan,  'OWNER'),
    (h_pet, u_olena, 'MEMBER'),
    (h_shd, u_roman, 'OWNER'),
    (h_shd, u_maria, 'MEMBER')
  on conflict do nothing;

  -- ------ Категорії (глобальні)
  insert into categories(name, category_type_code) values
    ('Зарплата','INCOME'),
    ('Фріланс','INCOME'),
    ('Відсотки за депозитом','INCOME'),
    ('Оренда','EXPENSE'),
    ('Продукти','EXPENSE'),
    ('Транспорт','EXPENSE'),
    ('Комунальні послуги','EXPENSE'),
    ('Розваги','EXPENSE'),
    ('Відсотки за кредитом','EXPENSE'),
    ('Аптека','EXPENSE'),
    ('Харчування поза домом','EXPENSE'),
    ('Пальне','EXPENSE'),
    ('Платіж по іпотеці','EXPENSE'),
    ('Стрімінгові сервіси','EXPENSE'),
    ('Переказ між рахунками','TRANSFER')
  on conflict do nothing;

  select id into cat_salary     from categories where name='Зарплата';
  select id into cat_freelance  from categories where name='Фріланс';
  select id into cat_dep_income from categories where name='Відсотки за депозитом';
  select id into cat_rent       from categories where name='Оренда';
  select id into cat_grocery    from categories where name='Продукти';
  select id into cat_transport  from categories where name='Транспорт';
  select id into cat_util       from categories where name='Комунальні послуги';
  select id into cat_ent        from categories where name='Розваги';
  select id into cat_loan_int   from categories where name='Відсотки за кредитом';
  select id into cat_pharmacy   from categories where name='Аптека';
  select id into cat_dining     from categories where name='Харчування поза домом';
  select id into cat_fuel       from categories where name='Пальне';
  select id into cat_mortgage   from categories where name='Платіж по іпотеці';
  select id into cat_stream     from categories where name='Стрімінгові сервіси';
  select id into cat_transfer   from categories where name='Переказ між рахунками';

  -- ------ Рахунки (всі UAH) — назви банк/тип, без "(Іван/Олена)"
  -- Іван (особисті)
  insert into accounts(user_id, household_id, name, currency, type_code, state_code, account_number)
  values (u_ivan, null, 'Monobank',     'UAH','CARD','ACTIVE','UAH-MONO-001')
  on conflict do nothing
  returning id into acc_ivan_mono;
  if acc_ivan_mono is null then select id into acc_ivan_mono from accounts where user_id=u_ivan and name='Monobank'; end if;

  insert into accounts(user_id, household_id, name, currency, type_code, state_code, account_number)
  values (u_ivan, null, 'Готівка',      'UAH','CASH','ACTIVE','UAH-CASH-01')
  on conflict do nothing returning id into acc_ivan_cash;
  if acc_ivan_cash is null then select id into acc_ivan_cash from accounts where user_id=u_ivan and name='Готівка'; end if;

  insert into accounts(user_id, household_id, name, currency, type_code, state_code, account_number)
  values (u_ivan, null, 'Заощадження',  'UAH','DEPOSIT','ACTIVE','UAH-SAV-0007')
  on conflict do nothing returning id into acc_ivan_sav;
  if acc_ivan_sav is null then select id into acc_ivan_sav from accounts where user_id=u_ivan and name='Заощадження'; end if;

  insert into accounts(user_id, household_id, name, currency, type_code, state_code, account_number)
  values (u_ivan, null, 'Брокерський',  'UAH','BROKER','ACTIVE','UAH-BRK-1022')
  on conflict do nothing returning id into acc_ivan_brk;
  if acc_ivan_brk is null then select id into acc_ivan_brk from accounts where user_id=u_ivan and name='Брокерський'; end if;

  insert into accounts(user_id, household_id, name, currency, type_code, state_code, account_number)
  values (u_ivan, null, 'Revolut',      'UAH','CARD','ACTIVE','UAH-REV-7742')
  on conflict do nothing returning id into acc_ivan_revo;
  if acc_ivan_revo is null then select id into acc_ivan_revo from accounts where user_id=u_ivan and name='Revolut'; end if;

  -- Олена (особисті)
  insert into accounts(user_id, household_id, name, currency, type_code, state_code, account_number)
  values (u_olena, null, 'ПриватБанк',  'UAH','CARD','ACTIVE','UAH-PRIV-11')
  on conflict do nothing returning id into acc_olena_pri;
  if acc_olena_pri is null then select id into acc_olena_pri from accounts where user_id=u_olena and name='ПриватБанк'; end if;

  -- Родинний фонд Петренків
  insert into accounts(user_id, household_id, name, currency, type_code, state_code, account_number)
  values (u_ivan, h_pet, 'Сімейний фонд', 'UAH','CARD','ACTIVE','UAH-FAM-PET-01')
  on conflict do nothing returning id into acc_fund_pet;
  if acc_fund_pet is null then
    select id into acc_fund_pet from accounts where household_id=h_pet and name='Сімейний фонд';
  end if;

  -- Спільні Шевченко–Дяченко
  insert into accounts(user_id, household_id, name, currency, type_code, state_code, account_number)
  values (u_roman, h_shd, 'Спільний рахунок', 'UAH','CARD','ACTIVE','UAH-JNT-5501')
  on conflict do nothing returning id into acc_joint_shd;
  if acc_joint_shd is null then
    select id into acc_joint_shd from accounts where household_id=h_shd and name='Спільний рахунок';
  end if;

  insert into accounts(user_id, household_id, name, currency, type_code, state_code, account_number)
  values (u_maria, h_shd, 'Заощадження на відпустку', 'UAH','DEPOSIT','ACTIVE','UAH-SAV-VA-22')
  on conflict do nothing returning id into acc_vac_sav;
  if acc_vac_sav is null then
    select id into acc_vac_sav from accounts where household_id=h_shd and name='Заощадження на відпустку';
  end if;

  -- ------ Вклади/кредити
  insert into loans(account_id, principal, interest_rate, start_date, end_date, loan_kind_code)
  values
    (acc_ivan_sav, 15000.00, 0.0400, date '2025-01-10', date '2026-01-10','DEPOSIT'),
    (acc_ivan_mono, 5000.00, 0.1999, date '2025-03-01', date '2026-03-01','CONSUMER_LOAN')
  on conflict do nothing;

  insert into loans(account_id, principal, interest_rate, start_date, end_date, loan_kind_code)
  values (acc_joint_shd, 180000.00, 0.0550, date '2024-09-01', date '2054-09-01','MORTGAGE')
  on conflict do nothing;

  -- ------ Повторювані операції (зарплата/оренда/іпотека)
  insert into recurring_rules(user_id, account_id, category_id, amount, note, cron, timezone, is_active) values
    (u_ivan,  acc_ivan_mono, cat_salary, 6500.00, 'Щомісячна зарплата','0 0 1 * *','Europe/Kyiv', true),
    (u_ivan,  acc_ivan_mono, cat_rent,  -2300.00,'Оренда квартири',     '0 0 3 * *','Europe/Kyiv', true),
    (u_roman, acc_joint_shd, cat_salary, 7800.00, 'Щомісячна зарплата','0 0 1 * *','Europe/Kyiv', true),
    (u_roman, acc_joint_shd, cat_mortgage, -1850.00,'Іпотека','0 0 6 * *','Europe/Kyiv', true),
    (u_maria, acc_joint_shd, cat_salary, 6200.00, 'Щомісячна зарплата','0 0 1 * *','Europe/Kyiv', true)
  on conflict do nothing;

  -- ------ Початкові залишки (2025-01-01)
  perform
    (select 1 where acc_ivan_mono is not null);
  if acc_ivan_mono is not null then
    insert into transactions(account_id, date, amount, category_id, currency, note) values
      (acc_ivan_mono, date '2025-01-01', 3200.00, null, 'UAH', 'Початковий залишок');
  end if;

  if acc_ivan_cash is not null then
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_cash, date '2025-01-01', 300.00, null, 'UAH', 'Початковий залишок');
  end if;

  if acc_ivan_sav is not null then
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_sav, date '2025-01-01', 15000.00, null, 'UAH', 'Початковий залишок');
  end if;

  if acc_ivan_brk is not null then
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_brk, date '2025-01-01', 12000.00, null, 'UAH', 'Початковий залишок');
  end if;

  if acc_ivan_revo is not null then
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_revo, date '2025-01-01', 600.00, null, 'UAH', 'Початковий залишок');
  end if;

  if acc_fund_pet is not null then
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_fund_pet, date '2025-01-01', 2500.00, null, 'UAH', 'Старт сімейного фонду');
  end if;

  if acc_olena_pri is not null then
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_olena_pri, date '2025-01-01', 2100.00, null, 'UAH', 'Початковий залишок');
  end if;

  if acc_joint_shd is not null then
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_joint_shd, date '2025-01-01', 5400.00, null, 'UAH', 'Початковий залишок');
  end if;

  if acc_vac_sav is not null then
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_vac_sav, date '2025-01-01', 1800.00, null, 'UAH', 'Початковий залишок');
  end if;

  -- ------ Місячні зарплати/оренда/іпотека за 12 міс.
  for i in 0..11 loop
    -- перше число місяця = зарплата
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_mono, (date_trunc('month', current_date) - (i||' months')::interval)::date, 6500.00, cat_salary, 'UAH', 'Зарплата');

    -- третє число місяця = оренда
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_mono, (date_trunc('month', current_date) - (i||' months')::interval + interval '2 day')::date, -2300.00, cat_rent, 'UAH', 'Оренда');

    -- спільний рахунок: зарплати Романа і Марії 1-го, іпотека 6-го
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_joint_shd, (date_trunc('month', current_date) - (i||' months')::interval)::date, 7800.00, cat_salary, 'UAH', 'Зарплата (Роман)');

    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_joint_shd, (date_trunc('month', current_date) - (i||' months')::interval)::date, 6200.00, cat_salary, 'UAH', 'Зарплата (Марія)');

    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_joint_shd, (date_trunc('month', current_date) - (i||' months')::interval + interval '5 day')::date, -1850.00, cat_mortgage, 'UAH', 'Іпотека');
  end loop;

  -- ------ Щомісячні внески у сімейний фонд + бекфіл 12 міс. (10-го)
  for i in 0..11 loop
    -- Іван -> Фонд
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_mono, (date_trunc('month', current_date) - (i||' months')::interval + interval '9 day')::date, -400.00, cat_transfer, 'UAH', 'Внесок Івана у фонд');

    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_fund_pet, (date_trunc('month', current_date) - (i||' months')::interval + interval '9 day')::date,  400.00, cat_transfer, 'UAH', 'Надходження у фонд від Івана');

    -- Олена -> Фонд
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_olena_pri, (date_trunc('month', current_date) - (i||' months')::interval + interval '9 day')::date, -400.00, cat_transfer, 'UAH', 'Внесок Олени у фонд');

    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_fund_pet, (date_trunc('month', current_date) - (i||' months')::interval + interval '9 day')::date,  400.00, cat_transfer, 'UAH', 'Надходження у фонд від Олени');
  end loop;

  -- ------ Повсякденні витрати (рандом), 12 міс. для Monobank Івана ~15 шт/міс
  for m in 0..11 loop
    for d in 1..15 loop
      -- розкидуємо по категоріях
      case ( (m*100 + d) % 4 )
        when 0 then
          insert into transactions(account_id, date, amount, category_id, currency, note)
          values (acc_ivan_mono, (date_trunc('month', current_date) - (m||' months')::interval + (d||' days')::interval)::date,
                  -round((120 + random()*1380)::numeric,2), cat_grocery, 'UAH', 'Повсякденна витрата');
        when 1 then
          insert into transactions(account_id, date, amount, category_id, currency, note)
          values (acc_ivan_mono, (date_trunc('month', current_date) - (m||' months')::interval + (d||' days')::interval)::date,
                  -round((120 + random()*1380)::numeric,2), cat_transport, 'UAH', 'Повсякденна витрата');
        when 2 then
          insert into transactions(account_id, date, amount, category_id, currency, note)
          values (acc_ivan_mono, (date_trunc('month', current_date) - (m||' months')::interval + (d||' days')::interval)::date,
                  -round((120 + random()*1380)::numeric,2), cat_util, 'UAH', 'Повсякденна витрата');
        else
          insert into transactions(account_id, date, amount, category_id, currency, note)
          values (acc_ivan_mono, (date_trunc('month', current_date) - (m||' months')::interval + (d||' days')::interval)::date,
                  -round((120 + random()*1380)::numeric,2), cat_ent, 'UAH', 'Повсякденна витрата');
      end case;
    end loop;
  end loop;

  -- ------ Пара витрат Олени (ПриватБанк)
  insert into transactions(account_id, date, amount, category_id, currency, note) values
    (acc_olena_pri, current_date - 10, -356.80, cat_pharmacy, 'UAH', 'Аптека'),
    (acc_olena_pri, current_date -  4, -610.00, cat_dining,   'UAH', 'Кафе з подругами');

  -- ------ Перекази (картка -> готівка; картка -> фонд)
  insert into transactions(account_id, date, amount, category_id, currency, note) values
    (acc_ivan_mono, current_date - 25, -300.00, cat_transfer, 'UAH','Зняття готівки'),
    (acc_ivan_cash, current_date - 25,  300.00, cat_transfer, 'UAH','Поповнення готівки'),
    (acc_ivan_mono, current_date - 12, -800.00, cat_transfer, 'UAH','Разовий внесок у фонд'),
    (acc_fund_pet,  current_date - 12,  800.00, cat_transfer, 'UAH','Разове надходження до фонду');

  -- ------ Відсотки (депозитний дохід та відсотки за кредитом) — 12 міс.
  for i in 0..11 loop
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_sav, (date_trunc('month', current_date) - (i||' months')::interval + interval '7 day')::date,
            50.00, cat_dep_income, 'UAH', 'Відсотки за депозитом');

    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_mono, (date_trunc('month', current_date) - (i||' months')::interval + interval '11 day')::date,
            -45.00, cat_loan_int, 'UAH', 'Відсотки за кредитом');
  end loop;

  -- ------ Вкладення (чеки) — приклади
  declare
    t_id_1 bigint;
    t_id_2 bigint;
  begin
    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_mono, current_date - 9, -862.40, cat_grocery, 'UAH', 'Щотижневі покупки')
    returning id into t_id_1;

    insert into transactions(account_id, date, amount, category_id, currency, note)
    values (acc_ivan_mono, current_date - 3, -421.80, cat_grocery, 'UAH', 'Швидкі покупки')
    returning id into t_id_2;

  end;

  insert into household_goals(household_id, name, target_amount, saved_amount, due_date) values
    (h_pet, 'Новий автомобіль', 35000.00, 5200.00, date '2026-12-31'),
    (h_shd, 'Літня відпустка',   8000.00, 2200.00, date '2026-07-01')
  on conflict do nothing;

end$$;
