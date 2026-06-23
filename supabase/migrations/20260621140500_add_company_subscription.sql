ALTER TABLE public.companies
ADD COLUMN IF NOT EXISTS subscription_plan text NOT NULL DEFAULT 'free',
ADD COLUMN IF NOT EXISTS subscription_status text NOT NULL DEFAULT 'active',
ADD COLUMN IF NOT EXISTS subscription_started_at timestamptz;
