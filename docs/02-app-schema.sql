-- Schema compatível com a API do app Cultivo (A1/A2).
-- Usa IDs TEXT (compatíveis com o app) e persiste sessões no banco.
-- Mantém o modelo de carteira embutido no usuário + ledger de movimentos,
-- que é o contrato usado pelo mobile/web.

CREATE TABLE IF NOT EXISTS app_users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer',
  roles TEXT[] NOT NULL DEFAULT ARRAY['customer'],
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  neighborhood TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  brl_balance_cents INTEGER NOT NULL DEFAULT 0 CHECK (brl_balance_cents >= 0),
  fagulhas INTEGER NOT NULL DEFAULT 0 CHECK (fagulhas >= 0),
  faiscas INTEGER NOT NULL DEFAULT 0 CHECK (faiscas >= 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Hortaliças',
  emoji TEXT NOT NULL DEFAULT '🥬',
  unit TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  price_brl_cents INTEGER NOT NULL DEFAULT 0 CHECK (price_brl_cents >= 0),
  price_fagulhas INTEGER NOT NULL DEFAULT 0 CHECK (price_fagulhas >= 0),
  price_faiscas INTEGER NOT NULL DEFAULT 0 CHECK (price_faiscas >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  storage TEXT NOT NULL DEFAULT 'ambient',
  is_basket BOOLEAN NOT NULL DEFAULT FALSE,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('in','out')),
  unit TEXT NOT NULL CHECK (unit IN ('brl_cents','fagulha','faisca')),
  amount INTEGER NOT NULL CHECK (amount > 0),
  reason TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_app_ledger_user ON app_ledger(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS app_orders (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES app_users(id),
  customer_name TEXT NOT NULL,
  neighborhood TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  total_brl_cents INTEGER NOT NULL DEFAULT 0,
  pay_mode TEXT NOT NULL DEFAULT 'pix_manual',
  status TEXT NOT NULL DEFAULT 'confirmed',
  route_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_app_orders_user ON app_orders(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS app_order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES app_orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  name TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0)
);

CREATE TABLE IF NOT EXISTS app_routes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  driver TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'planned',
  stop_order_ids TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_posts (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL REFERENCES app_users(id),
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL DEFAULT 'customer',
  author_roles TEXT[] NOT NULL DEFAULT ARRAY['customer'],
  category TEXT NOT NULL DEFAULT 'Coluna',
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES app_posts(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_app_notif_user ON app_notifications(user_id, created_at DESC);

-- Sessões persistentes (A2): sobrevivem a reinício da API
CREATE TABLE IF NOT EXISTS app_sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days')
);
CREATE INDEX IF NOT EXISTS idx_app_sessions_user ON app_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_app_sessions_expires ON app_sessions(expires_at);
