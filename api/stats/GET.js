/**
 * Vercel Serverless Function - GET /api/stats
 * Fetch statistics data
 */

import { readFileSync } from 'fs';
import { join } from 'path';

export const config = {
    runtime: 'edge',
};

export default async function handler(req) {
    // CORS Headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers });
    }

    if (req.method !== 'GET') {
        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers: { ...headers, 'Content-Type': 'application/json' } }
        );
    }

    try {
        // Load data (in production, use Vercel KV or external DB)
        const dataPath = join(process.cwd(), 'data.json');
        const db = JSON.parse(readFileSync(dataPath, 'utf8'));

        // Track simple view (optional - limited in edge runtime)
        const { page = '/' } = Object.fromEntries(new URL(req.url).searchParams);
        
        return new Response(
            JSON.stringify({
                success: true,
                 {
                    visitors: db.visitors,
                    pages: db.pages,
                    referrers: db.referrers,
                    devices: db.devices,
                    lastUpdated: db.lastUpdated
                },
                timestamp: new Date().toISOString()
            }),
            { 
                status: 200, 
                headers: { ...headers, 'Content-Type': 'application/json' } 
            }
        );
    } catch (error) {
        return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { 
                status: 500, 
                headers: { ...headers, 'Content-Type': 'application/json' } 
            }
        );
    }
}