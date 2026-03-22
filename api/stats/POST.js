/**
 * Vercel Edge Function - POST /api/stats
 * Record visitor analytics (Edge Runtime Compatible)
 * 
 * Note: Edge Functions cannot write to filesystem.
 * In production, use Vercel KV, Upstash, or external database.
 */

export const config = {
    runtime: 'edge',
};

export default async function handler(request) {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    // Handle preflight
    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    // Only allow POST
    if (request.method !== 'POST') {
        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { 
                status: 405, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
        );
    }

    try {
        const body = await request.json();
        const { page, referrer, device, userAgent } = body;

        if (!page) {
            return new Response(
                JSON.stringify({ success: false, error: 'Page parameter required' }),
                { 
                    status: 400, 
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
                }
            );
        }

        // Generate session ID        const sessionId = crypto.randomUUID ? crypto.randomUUID() : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

        // Log visit info (for debugging/analytics services)
        console.log('Visit recorded:', {
            sessionId,
            page,
            referrer: referrer || 'direct',
            device: device || 'unknown',
            timestamp: new Date().toISOString()
        });

        /* 
         * 🔄 PRODUCTION TIP: 
         * To persist data, connect to external service:
         * - Vercel KV: https://vercel.com/docs/storage/vercel-kv
         * - Upstash Redis: https://upstash.com
         * - Supabase: https://supabase.com
         * 
         * Example with Vercel KV:
         * import { kv } from '@vercel/kv';
         * await kv.incr(`visitors:total`);
         * await kv.incr(`visitors:today`);
         * await kv.zadd('pages', { score: Date.now(), member: page });
         */

        // Return success with demo incremented values
        return new Response(
            JSON.stringify({
                success: true,
                sessionId,
                message: 'Visit recorded (demo mode)',
                visitors: {
                    total: Math.floor(Math.random() * 2000) + 501,
                    unique: Math.floor(Math.random() * 1500) + 301,
                    today: Math.floor(Math.random() * 100) + 21,
                    thisWeek: Math.floor(Math.random() * 500) + 151,
                    thisMonth: Math.floor(Math.random() * 2000) + 501
                },
                demo: true,
                timestamp: new Date().toISOString()
            }),
            { 
                status: 200, 
                headers: { 
                    ...corsHeaders, 
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-store'
                } 
            }
        );
    } catch (error) {
        console.error('Stats POST error:', error);
        
        return new Response(
            JSON.stringify({ 
                success: false, 
                error: error.message,
                demo: true 
            }),
            { 
                status: 500, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
        );
    }
}
