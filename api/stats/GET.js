/**
 * Vercel Edge Function - GET /api/stats
 * Fetch statistics data (Edge Runtime Compatible)
 * 
 * Note: Edge Functions cannot use fs/path modules.
 * Data is served from static data.json or demo fallback.
 */

export const config = {
    runtime: 'edge',
};

// Demo data fallback (used when data.json not accessible)
const getDemoData = () => ({
    visitors: {
        total: Math.floor(Math.random() * 2000) + 500,
        unique: Math.floor(Math.random() * 1500) + 300,
        today: Math.floor(Math.random() * 100) + 20,
        thisWeek: Math.floor(Math.random() * 500) + 150,
        thisMonth: Math.floor(Math.random() * 2000) + 500
    },
    pages: {
        '/': { views: 1247, avgTime: 145 },
        '/skills': { views: 756, avgTime: 210 },
        '/contact': { views: 445, avgTime: 52 }
    },
    referrers: {
        direct: 456,
        google: 389,
        github: 234,
        instagram: 123,
        other: 45
    },
    devices: {
        desktop: 678,
        mobile: 445,
        tablet: 124
    },
    lastUpdated: new Date().toISOString()
});

export default async function handler(request) {
    // CORS Headers for Edge
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    // Handle preflight    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    // Only allow GET
    if (request.method !== 'GET') {
        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { 
                status: 405, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
        );
    }

    try {
        // Try to fetch static data.json (Edge-compatible way)
        let statsData;
        
        try {
            // Construct absolute URL for data.json
            const url = new URL(request.url);
            const baseUrl = `${url.protocol}//${url.host}`;
            const dataUrl = `${baseUrl}/data.json?t=${Date.now()}`;
            
            const response = await fetch(dataUrl, { 
                headers: { 'Cache-Control': 'no-cache' } 
            });
            
            if (response.ok) {
                statsData = await response.json();
            } else {
                statsData = getDemoData();
            }
        } catch (fetchError) {
            // Fallback to demo data if fetch fails
            console.log('Using demo data:', fetchError.message);
            statsData = getDemoData();
        }

        // Track simple view (optional, limited in Edge)
        const { searchParams } = new URL(request.url);
        const page = searchParams.get('page') || '/';

        return new Response(
            JSON.stringify({
                success: true,
                 {
                    visitors: statsData.visitors,
                    pages: statsData.pages,                    referrers: statsData.referrers,
                    devices: statsData.devices,
                    lastUpdated: statsData.lastUpdated || new Date().toISOString()
                },
                page,
                timestamp: new Date().toISOString(),
                edge: true
            }),
            { 
                status: 200, 
                headers: { 
                    ...corsHeaders, 
                    'Content-Type': 'application/json',
                    'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60'
                } 
            }
        );

    } catch (error) {
        console.error('Stats GET error:', error);
        
        // Return demo data on error
        const demoData = getDemoData();
        
        return new Response(
            JSON.stringify({
                success: true,
                demo: true,
                 {
                    visitors: demoData.visitors,
                    pages: demoData.pages,
                    referrers: demoData.referrers,
                    devices: demoData.devices,
                    lastUpdated: new Date().toISOString()
                },
                timestamp: new Date().toISOString()
            }),
            { 
                status: 200, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
        );
    }
}
