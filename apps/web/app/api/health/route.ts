import { json } from '@artistri/api/server';

export const dynamic = 'force-dynamic';

export function GET() {
  return json({
    status: 'ok',
    service: 'artistri-web',
    timestamp: new Date().toISOString(),
    env: {
      supabase_configured: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      ),
      r2_configured: Boolean(
        process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_R2_BUCKET_MEDIA,
      ),
      stripe_configured: Boolean(process.env.STRIPE_SECRET_KEY),
    },
  });
}
