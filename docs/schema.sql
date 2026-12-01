-- Modelagem Inicial do Banco de Dados — Projeto Cultivo (PostgreSQL)
-- Suporta: Níveis de acesso, Auto-cadastro por e-mail, Notificações, Reais + Fagulha/Faísca, Comunidade e Rotas.

CREATE TYPE user_role AS ENUM ('customer', 'columnist', 'driver', 'admin');
CREATE TYPE currency_unit AS ENUM ('brl_cents', 'fagulha', 'faisca');
CREATE TYPE ledger_reason AS ENUM (
  'pix_deposit',      -- Recarga/pagamento em reais
  'volunteer_work',   -- Trabalho voluntário
  'direct_purchase',  -- Compra direta
  'recognition',      -- Reconhecimento comunitário
  'p2p_transfer',     -- Transferência entre usuários
  'order_payment',    -- Pagamento de pedido no marketplace
  'order_refund',     -- Estorno de pedido
  'admin_adjustment'  -- Ajuste administrativo auditado
);
CREATE TYPE order_status AS ENUM (
  'pending_payment',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled'
);
CREATE TYPE payment_method AS ENUM ('brl_wallet', 'pix_manual', 'pix_auto', 'card', 'fagulha_faisca', 'hybrid');
CREATE TYPE post_category AS ENUM ('coluna', 'projeto_social', 'acao_politica', 'agradecimento');

-- 1. Usuários, Níveis de Acesso e Endereços
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  handle TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  password_hash TEXT NOT NULL,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'customer',
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  street TEXT NOT NULL,
  number TEXT NOT NULL,
  complement TEXT,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL,
  zone TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  is_default BOOLEAN NOT NULL DEFAULT FALSE
);

-- 2. Notificações
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'system', -- order, wallet, community, cycle
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, created_at DESC);

-- 3. Carteira e Livro-Razão (Reais + Fagulha & Faísca)
CREATE TABLE wallets (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  brl_balance_cents INTEGER NOT NULL DEFAULT 0 CHECK (brl_balance_cents >= 0),
  fagulhas_balance INTEGER NOT NULL DEFAULT 0 CHECK (fagulhas_balance >= 0),
  faiscas_balance INTEGER NOT NULL DEFAULT 0 CHECK (faiscas_balance >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_user_id UUID NOT NULL REFERENCES wallets(user_id),
  counterparty_user_id UUID REFERENCES users(id),
  issued_by_admin_id UUID REFERENCES users(id),
  currency currency_unit NOT NULL,
  amount INTEGER NOT NULL,
  reason ledger_reason NOT NULL,
  description TEXT,
  reference_order_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ledger_user_created ON ledger_entries(wallet_user_id, created_at DESC);

-- 4. Catálogo Agroecológico (Prioridade em R$ + opção solidária)
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  unit_label TEXT NOT NULL,
  price_brl_cents INTEGER NOT NULL CHECK (price_brl_cents >= 0),
  price_faiscas INTEGER CHECK (price_faiscas >= 0),
  price_fagulhas INTEGER CHECK (price_fagulhas >= 0),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  is_basket BOOLEAN NOT NULL DEFAULT FALSE,
  basket_item_count INTEGER,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Ciclos Fixos de Entrega e Pedidos
CREATE TABLE delivery_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  delivery_date DATE NOT NULL,
  cutoff_at TIMESTAMPTZ NOT NULL,
  max_orders INTEGER,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT UNIQUE NOT NULL,
  customer_id UUID NOT NULL REFERENCES users(id),
  address_id UUID NOT NULL REFERENCES addresses(id),
  cycle_id UUID REFERENCES delivery_cycles(id),
  status order_status NOT NULL DEFAULT 'pending_payment',
  payment_method payment_method NOT NULL,
  total_brl_cents INTEGER NOT NULL DEFAULT 0,
  total_fagulhas INTEGER NOT NULL DEFAULT 0,
  total_faiscas INTEGER NOT NULL DEFAULT 0,
  pix_receipt_note TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  product_name_snapshot TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_brl_cents INTEGER NOT NULL DEFAULT 0,
  unit_fagulhas INTEGER NOT NULL DEFAULT 0,
  unit_faiscas INTEGER NOT NULL DEFAULT 0
);

-- 6. Comunidade (Colunistas, Projetos Sociais/Políticos e Comentários)
CREATE TABLE community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES users(id),
  category post_category NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Montagem de Rotas de Entrega
CREATE TABLE delivery_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID REFERENCES delivery_cycles(id),
  driver_id UUID REFERENCES users(id),
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE route_stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID NOT NULL REFERENCES delivery_routes(id) ON DELETE CASCADE,
  order_id UUID NOT NULL UNIQUE REFERENCES orders(id),
  stop_order INTEGER NOT NULL,
  delivered_at TIMESTAMPTZ,
  delivery_note TEXT
);
