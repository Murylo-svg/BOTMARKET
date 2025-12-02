-- Migrate from Stripe to Mercado Pago
-- Add mercadopago_payment_id column to subscriptions
ALTER TABLE public.subscriptions 
ADD COLUMN IF NOT EXISTS mercadopago_payment_id TEXT;

-- Add mercadopago_account_id column to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS mercadopago_account_id TEXT;

-- Remove stripe columns (keep them for historical data if needed)
-- ALTER TABLE public.subscriptions DROP COLUMN IF EXISTS stripe_subscription_id;
-- ALTER TABLE public.profiles DROP COLUMN IF EXISTS stripe_account_id;
-- ALTER TABLE public.plans DROP COLUMN IF EXISTS stripe_price_id;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_mercadopago ON public.subscriptions(mercadopago_payment_id);
CREATE INDEX IF NOT EXISTS idx_profiles_mercadopago ON public.profiles(mercadopago_account_id);
