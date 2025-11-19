-- V1__init.sql (lean, commented)


-- =====================================================
-- LOOKUPS - довідники для стабільних наборів значень
-- =====================================================

create table if not exists category_types (
  code varchar(20) primary key,      -- ключ типу категорії: INCOME | EXPENSE | TRANSFER ...
  name varchar(100) not null         -- людиночитна назва типу
);

create table if not exists loan_kinds (
  code varchar(20) primary key,      -- ключ виду позики/вкладу: DEPOSIT | LOAN | MORTGAGE ...
  name varchar(100) not null         -- назва виду
);

create table if not exists account_states (
  code varchar(20) primary key,      -- стан рахунку: ACTIVE | CLOSED | FROZEN ...
  name varchar(100) not null         -- опис стану
);

create table if not exists account_types (
  code varchar(20) primary key,      -- вид рахунку: CARD, CASH, DEPOSIT, BROKER...
  name varchar(100) not null         -- назва виду рахунку
);

create table if not exists household_roles (
  code varchar(30) primary key,
  name varchar(100) not null
);

-- =====================================================
-- CORE / SECURITY
-- =====================================================

create table if not exists users (
  id            bigserial primary key,           -- ідентифікатор користувача
  name          varchar(200) not null,           -- ім'я/нік
  email         varchar(200) not null unique,    -- унікальна по всій системі пошта (логін)
  password_hash varchar(255) not null,           -- хеш пароля
  created_at    timestamptz default now()        -- коли створено користувача
);

create table if not exists households (
  id   bigserial primary key,     -- ідентифікатор
  name varchar(200) not null      -- назва спільного накопичення (сім'ї/групи)
);

create table if not exists household_members (
  household_id bigint not null references households(id) on delete cascade, -- учасник належить до групи
  user_id      bigint not null references users(id) on delete cascade,      -- прив'язка до користувача
  role_code    varchar(30) not null references household_roles(code),       -- роль у групі
  primary key (household_id, user_id)                                       -- унікальна участь користувача в групі
);

-- =====================================================
-- ACCOUNTS & CATEGORIES
-- =====================================================

create table if not exists accounts (
  id             bigserial primary key,                 -- ідентифікатор рахунку
  user_id        bigint not null references users(id) on delete cascade, -- власник рахунку (персональний)
  household_id   bigint references households(id) on delete set null,    -- опційно: спільний рахунок сім'ї
  name           varchar(200) not null,                 -- назва рахунку, відображається в UI
  currency       varchar(10) not null,                  -- валюта рахунку, напр. UAH (ISO код)
  type_code      varchar(20) not null references account_types(code), -- тип рахунку (lookup)
  state_code     varchar(20) not null references account_states(code),-- стан рахунку (lookup)
  account_number varchar(50) not null,                  -- номер/IBAN/внутрішній ідентифікатор
  constraint uk_accounts_user_name unique (user_id, name) -- унікальна назва в межах користувача
);

create table if not exists categories (
  id                  bigserial primary key,                      -- ідентифікатор категорії
  name                varchar(150) not null,                      -- назва (їжа, зарплата, оренда...)
  category_type_code  varchar(20) not null references category_types(code), -- тип: дохід/витрата/переказ
  constraint uk_categories_user_name_type unique (name, category_type_code) -- комбінований констрейнт, щоб не було дубляжу назв у межах типу
);

-- =====================================================
-- LOANS (депозити/кредити)
-- Опис фінінструментів із відсотками, прив'язаних до рахунків
-- =====================================================

create table if not exists loans (
  id             bigserial primary key,                                -- ідентифікатор позики/вкладу
  account_id     bigint not null references accounts(id) on delete cascade, -- до якого рахунку прив'язано
  principal      numeric(19,2) not null,                               -- основна сума (тіло)
  interest_rate  numeric(7,4) not null,                                -- річна ставка (наприклад 0.1200 = 12%)
  start_date     date not null,                                        -- дата початку
  end_date       date,                                                 -- дата завершення (для депозиту/кредиту)
  loan_kind_code varchar(20) not null references loan_kinds(code)      -- вид інструменту (lookup)
);

-- =====================================================
-- HOUSEHOLD GOALS (спільні сімейні накопичення)
-- =====================================================

create table if not exists household_goals (
  id           bigserial primary key,
  household_id bigint not null references households(id) on delete cascade,
  name         varchar(200) not null,                  -- наприклад "Новий автомобіль", "Ремонт"
  target_amount numeric(19,2) not null,                -- цільова сума
  saved_amount  numeric(19,2) not null default 0,      -- поточно накопичено вручну або через транзакції
  due_date     date                                    -- бажана дата досягнення
);

-- =====================================================
-- TRANSACTIONS (операції)
-- Базовий журнал рухів коштів: доходи, витрати, перекази, нарахування по кредитах/депозитах
-- =====================================================

create table if not exists transactions (
  id          bigserial primary key,                     -- унікальний ID
  account_id  bigint not null references accounts(id) on delete cascade, -- рахунок
  date        date not null,                            -- дата операції
  amount      numeric(19,2) not null,                   -- сума (+дохід / -витрата)
  category_id bigint references categories(id),         -- категорія (може бути NULL для внутрішніх рухів)
  currency       varchar(10) not null,                  -- валюта
  note        varchar(1000),                            -- коментар
  loan_id     bigint references loans(id) on delete set null, -- прив’язка до кредиту/депозиту (опційно)
  goal_id     bigint references household_goals(id) on delete set null, -- прив'язка до цілі (опційно)
  created_at  timestamptz default now(),                -- коли додано
  updated_at  timestamptz                               -- коли змінено
);
-- =====================================================
-- RECURRING (періодичні операції)
-- Шаблони для автогенерації записів (зарплата, оренда, абонплата)
-- =====================================================

create table if not exists recurring_rules (
  id         bigserial primary key,                                    -- ідентифікатор правила
  user_id    bigint not null references users(id) on delete cascade,   -- кому належить шаблон
  account_id bigint not null references accounts(id) on delete cascade,-- з якого/на який рахунок
  category_id bigint references categories(id),                        -- категорія операції
  amount     numeric(19,2) not null,                                   -- сума за шаблоном (+/-)
  note       varchar(1000),                                            -- коментар/опис шаблону
  cron       varchar(120) not null,                                    -- CRON-подібний вираз (наприклад "0 0 1 * *")
  timezone   varchar(60) not null default 'Europe/Kyiv',               -- TZ для правильного запуску
  is_active  boolean not null default true,                            -- чи активне правило
  next_run_at timestamptz                                              -- коли очікується наступний запуск (кеш для планувальника)
);

-- =====================================================
-- INDEXES
-- =====================================================

-- Accounts
create index if not exists idx_accounts_user      on accounts(user_id);         -- фільтрувати рахунки користувача
create index if not exists idx_accounts_household on accounts(household_id);    -- швидкий вибір спільних рахунків
create index if not exists idx_accounts_state     on accounts(state_code);      -- вибір активних/закритих

-- Categories
create index if not exists idx_categories_type on categories(category_type_code);-- групування за типами

-- Transactions
create index if not exists idx_transactions_account_date on transactions(account_id, date);
create index if not exists idx_transactions_category     on transactions(category_id);
create index if not exists idx_tx_loan                   on transactions(loan_id);

-- Recurring
create index if not exists idx_recurring_user_active on recurring_rules(user_id, is_active); -- вибір активних правил користувача
create index if not exists idx_recurring_next_run    on recurring_rules(next_run_at);        -- планувальник: що запускати далі
