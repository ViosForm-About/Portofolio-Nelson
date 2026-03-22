/**
 * Vercel Serverless Function - POST /api/stats
 * Record new visitor/page view
 */

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

export const config = {
    runtime: 'edge',
};

export default async function handler(req) {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers });
    }

    if (req.method !== 'POST') {
        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers: { ...headers, 'Content-Type': 'application/json' } }
        );
    }

    try {
        const body = await req.json();
        const { page, referrer, device, userAgent } = body;

        if (!page) {
            return new Response(
                JSON.stringify({ success: false, error: 'Page required' }),
                { status: 400, headers: { ...headers, 'Content-Type': 'application/json' } }
            );
        }

        // Load & update data
        const dataPath = join(process.cwd(), 'data.json');
        let db = JSON.parse(readFileSync(dataPath, 'utf8'));

        const sessionId = uuidv4();
        const visitData = {
            id: sessionId,
            page,
            referrer: referrer || 'direct',
            device: device || 'unknown',
            userAgent: userAgent || '',
            timestamp: new Date().toISOString()
        };

        // Update stats
        db.visitors.total = (db.visitors.total || 0) + 1;
        db.visitors.today = (db.visitors.today || 0) + 1;
        
        if (!db.pages[page]) db.pages[page] = { views: 0, avgTime: 0 };
        db.pages[page].views++;
        
        const refDomain = referrer === 'direct' ? 'direct' : new URL(referrer).hostname;
        if (db.referrers[refDomain]) {
            db.referrers[refDomain]++;
        } else {
            db.referrers.other = (db.referrers.other || 0) + 1;
        }
        
        db.devices[device || 'unknown'] = (db.devices[device || 'unknown'] || 0) + 1;
        db.lastUpdated = new Date().toISOString();

        // Save (Note: Edge runtime has limited FS access - use external DB for production)
        // For demo purposes only:
        try {
            writeFileSync(dataPath, JSON.stringify(db, null, 2), 'utf8');
        } catch (e) {
            console.log('FS write not available in edge, using memory only');
        }

        return new Response(
            JSON.stringify({
                success: true,
                sessionId,
                message: 'Visit recorded',
                visitors: db.visitors
            }),
            { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } }
        );

    } catch (error) {
        return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 500, headers: { ...headers, 'Content-Type': 'application/json' } }
        );
    }
}