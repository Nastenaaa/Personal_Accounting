-- V2__transaction_attachments.sql

create table if not exists transaction_attachments (
  id            bigserial primary key,
  transaction_id bigint not null references transactions(id) on delete cascade,
  file_name     varchar(255) not null,
  content_type  varchar(100) not null,
  size_bytes    bigint not null default 0,
  data          bytea not null,
  created_at    timestamptz default now()
);

create index if not exists idx_tx_attachments_tx on transaction_attachments(transaction_id);

