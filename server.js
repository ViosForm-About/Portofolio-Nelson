/**
 * KEVIN CP Portfolio - Local Server
 * Untuk development lokal. Vercel menggunakan serverless functions di /api
 */

import express from 'express';
import cors from 'cors';
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Load data
const dataPath = join(__dirname, 'data.json');
let db = JSON.parse(readFileSync(dataPath, 'utf8'));

// ===== API ENDPOINTS =====

// GET Statistics
app.get('/api/stats', (req, res) => {
    const { page = '/', action = 'view' } = req.query;
    
    // Track visitor if enabled
    if (action === 'view' && page) {
        trackVisit(page, req);
    }
    
    res.json({
        success: true,
         {
            visitors: db.visitors,
            pages: db.pages,
            referrers: db.referrers,
            devices: db.devices,
            lastUpdated: db.lastUpdated
        },
        timestamp: new Date().toISOString()
    });
});
// POST - Record new visit
app.post('/api/stats', (req, res) => {
    const { page, referrer, device, userAgent } = req.body;
    
    if (!page) {
        return res.status(400).json({ success: false, error: 'Page required' });
    }
    
    const sessionId = uuidv4();
    const visitData = {
        id: sessionId,
        page,
        referrer: referrer || 'direct',
        device: device || 'unknown',
        userAgent: userAgent || '',
        timestamp: new Date().toISOString(),
        ip: req.ip || req.headers['x-forwarded-for'] || 'unknown'
    };
    
    // Update database
    updateStats(visitData);
    
    res.json({
        success: true,
        sessionId,
        message: 'Visit recorded',
         db.visitors
    });
});

// ===== HELPER FUNCTIONS =====

function trackVisit(page, req) {
    const now = new Date();
    const today = now.toDateString();
    
    // Update total visitors
    db.visitors.total++;
    db.visitors.today = (db.visitors.today || 0) + 1;
    
    // Update page views
    if (!db.pages[page]) {
        db.pages[page] = { views: 0, avgTime: 0 };
    }
    db.pages[page].views++;
    
    // Update referrer
    const referrer = req.headers.referer || 'direct';
    const refDomain = referrer === 'direct' ? 'direct' : new URL(referrer).hostname;
    if (db.referrers[refDomain]) {        db.referrers[refDomain]++;
    } else {
        db.referrers.other = (db.referrers.other || 0) + 1;
    }
    
    // Update device
    const ua = req.headers['user-agent'] || '';
    const device = ua.includes('Mobile') ? 'mobile' : ua.includes('Tablet') ? 'tablet' : 'desktop';
    db.devices[device] = (db.devices[device] || 0) + 1;
    
    // Save
    db.lastUpdated = now.toISOString();
    saveData();
}

function updateStats(visitData) {
    trackVisit(visitData.page, { 
        headers: { 
            referer: visitData.referrer, 
            'user-agent': visitData.userAgent 
        } 
    });
    
    // Add to session data (keep last 1000)
    db.sessionData.unshift(visitData);
    if (db.sessionData.length > 1000) {
        db.sessionData.pop();
    }
    
    saveData();
}

function saveData() {
    try {
        writeFileSync(dataPath, JSON.stringify(db, null, 2), 'utf8');
    } catch (err) {
        console.error('Error saving ', err);
    }
}

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 KEVIN CP Portfolio running on http://localhost:${PORT}`);
    console.log(`📊 Stats API: http://localhost:${PORT}/api/stats`);
});
export default app;