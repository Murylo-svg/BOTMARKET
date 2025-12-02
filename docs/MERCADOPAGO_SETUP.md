# Mercado Pago Integration Guide

This document outlines how to set up and use Mercado Pago for subscription payments in BotMart.

## Environment Variables

Add the following environment variables to your `.env.local` or Vercel project settings:

\`\`\`
MERCADOPAGO_ACCESS_TOKEN=your_access_token_here
NEXT_PUBLIC_APP_URL=http://localhost:3000 (or your production URL)
\`\`\`

## Getting Your Mercado Pago Credentials

1. Go to [Mercado Pago Developer](https://www.mercadopago.com/developers)
2. Create a developer account or log in
3. Navigate to the "Credentials" section
4. Copy your **Access Token** (it will be a long string starting with "APP_USR")
5. Add this token to your environment variables

## How It Works

### 1. Creating a Preference (Checkout)

When a user subscribes to a bot plan:

\`\`\`typescript
const url = await startCheckoutSession(planId)
// User is redirected to Mercado Pago checkout
\`\`\`

The preference includes:
- Bot name and plan tier
- Price in BRL (Brazilian Real)
- User email
- Return URLs for success/failure/pending
- External reference (user_id-plan_id for tracking)

### 2. Payment Confirmation

After payment, Mercado Pago sends a webhook notification to `/api/webhooks/mercadopago`

The webhook:
1. Fetches the payment details from Mercado Pago API
2. Verifies the payment is approved
3. Creates or updates a subscription record in the database
4. The user is redirected to success/failure/pending page

### 3. Subscription Management

Subscriptions are stored in the database with:
- User ID
- Plan ID
- Payment ID from Mercado Pago
- Status (active, canceled, past_due)
- Period end date (automatically set to 30 days from payment)

## Webhook Configuration

BotMart automatically handles Mercado Pago webhooks at:
\`\`\`
POST /api/webhooks/mercadopago
\`\`\`

### Setting Up Webhooks in Mercado Pago

1. Log in to [Mercado Pago Developer](https://www.mercadopago.com/developers)
2. Go to your app settings
3. Navigate to "Webhooks"
4. Add a new webhook with URL: `https://yourdomain.com/api/webhooks/mercadopago`
5. Select notification type: **Payment**
6. Save

**Note:** Webhooks are automatically sent for payment status changes.

## Payment Flow

\`\`\`
User → BotMart → Mercado Pago → User Payment → Mercado Pago Webhook → Database Updated
\`\`\`

1. User clicks "Subscribe to Plan"
2. Redirected to `/checkout/[planId]`
3. Checkout form initializes preference
4. User redirected to Mercado Pago checkout
5. User completes payment
6. Redirected back to BotMart (success/failure/pending)
7. Webhook confirms payment
8. Subscription activated in database

## Handling Different Payment Statuses

After a payment, users see:

- **Success**: Payment approved, subscription active
- **Pending**: Payment pending (PSP validation, manual review)
- **Failure**: Payment rejected or cancelled

## Testing

### Sandbox Mode

Use test cards provided by Mercado Pago:
- **Visa**: 4111 1111 1111 1111
- **Mastercard**: 5555 4444 3333 1111
- **Expiration**: Any future date (MM/YY)
- **CVV**: Any 3 digits
- **Email**: Any valid email

Use your **Sandbox Access Token** for testing.

### Production Mode

Switch to your **Production Access Token** when ready to go live.

## Currency

BotMart currently uses **BRL (Brazilian Real)** as the primary currency.

To change currency:
1. Update `currency_id` in `/app/actions/mercadopago-checkout.ts`
2. Ensure prices are formatted correctly for the new currency

## Database Schema Changes

The migration adds:
- `mercadopago_payment_id` column to subscriptions table
- `mercadopago_account_id` column to profiles table (for seller payouts)

Run the migration script:
\`\`\`sql
scripts/003_migrate_to_mercadopago.sql
\`\`\`

## Troubleshooting

### Webhook not triggering?
1. Check webhook URL is publicly accessible
2. Verify HTTPS is enabled
3. Check Mercado Pago logs for webhook attempts
4. Ensure access token has webhooks permission

### Payment shows but subscription not created?
1. Check `/api/webhooks/mercadopago` logs
2. Verify payment status is "approved"
3. Check database for subscription record
4. Verify external_reference format: `{user_id}-{plan_id}`

### User redirected to wrong page?
1. Check `back_urls` in preference configuration
2. Verify `NEXT_PUBLIC_APP_URL` environment variable
3. Ensure return URLs are publicly accessible

## References

- [Mercado Pago API Documentation](https://www.mercadopago.com/developers/en/docs)
- [Preferences API](https://www.mercadopago.com.co/developers/en/docs/preferences/landing)
- [Webhooks Documentation](https://www.mercadopago.com.co/developers/en/docs/webhooks/landing)
- [Test Cards](https://www.mercadopago.com.co/developers/en/docs/resources/test-cards/landing)
