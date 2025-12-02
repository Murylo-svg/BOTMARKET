# Migration from Stripe to Mercado Pago

This guide explains the changes made to migrate from Stripe to Mercado Pago for payment processing.

## What Changed

### Removed Files
- These files are no longer used but can be kept for reference:
  - `app/actions/stripe-checkout.ts` (replaced by `app/actions/mercadopago-checkout.ts`)
  - `app/api/webhooks/stripe/route.ts` (replaced by `app/api/webhooks/mercadopago/route.ts`)
  - `lib/stripe.ts` (replaced by `lib/mercadopago.ts`)

### New Files
- `app/actions/mercadopago-checkout.ts` - Server action for creating checkout sessions
- `app/api/webhooks/mercadopago/route.ts` - Webhook handler for payment confirmations
- `lib/mercadopago.ts` - Mercado Pago client initialization
- `app/checkout/success/page.tsx` - Payment success page
- `app/checkout/failure/page.tsx` - Payment failure page
- `app/checkout/pending/page.tsx` - Payment pending page

### Updated Files
- `components/checkout-form.tsx` - Replaced Stripe Embedded Checkout with redirect flow
- `app/checkout/[planId]/page.tsx` - Updated copy to mention Mercado Pago
- `app/page.tsx` - Updated homepage feature description
- `app/privacy/page.tsx` - Updated privacy policy
- `app/sell/page.tsx` - Updated seller benefits
- `app/seller/apply/page.tsx` - Updated seller application

### Database Changes
- Migration script: `scripts/003_migrate_to_mercadopago.sql`
  - Added `mercadopago_payment_id` to subscriptions
  - Added `mercadopago_account_id` to profiles
  - Kept Stripe columns for historical data (can be removed later)

## Key Differences

| Feature | Stripe | Mercado Pago |
|---------|--------|--------------|
| Checkout Type | Embedded | Redirect (Iframe possible) |
| Payment Confirmation | Webhook | Webhook |
| Test Mode | Separate test keys | Sandbox mode |
| Currency | Multi-currency | Regional support |
| Account | Connects | Optional payout account |

## Setup Steps

1. **Get Mercado Pago Credentials**
   - Create account at [Mercado Pago Developer](https://www.mercadopago.com/developers)
   - Copy your Access Token

2. **Set Environment Variables**
   \`\`\`
   MERCADOPAGO_ACCESS_TOKEN=your_token
   NEXT_PUBLIC_APP_URL=your_url
   \`\`\`

3. **Run Database Migration**
   - Go to Supabase SQL Editor
   - Run `scripts/003_migrate_to_mercadopago.sql`

4. **Set Up Webhooks**
   - In Mercado Pago Developer Dashboard
   - Add webhook: `https://yourdomain.com/api/webhooks/mercadopago`
   - Select "Payment" notifications

5. **Test the Flow**
   - Use test cards from Mercado Pago
   - Verify subscriptions appear in database

## Testing Checklist

- [ ] User can view bot details
- [ ] User can click "Subscribe" button
- [ ] Redirect to Mercado Pago checkout works
- [ ] Test payment processes correctly
- [ ] Webhook confirms payment
- [ ] Subscription appears in dashboard
- [ ] Success page displays
- [ ] User receives email confirmation (if configured)

## Rollback

If you need to rollback to Stripe:

1. Keep the old Stripe files (they're not deleted)
2. Restore the original imports in components
3. Revert the database migration (the old columns are still there)

## Support

See `docs/MERCADOPAGO_SETUP.md` for detailed Mercado Pago documentation.
