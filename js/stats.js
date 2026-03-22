/**
 * KEVIN CP - Web Statistics Module
 * Real-time visitor tracking & analytics display
 */

class WebStats {
    constructor(config) {
        this.apiEndpoint = config.apiEndpoint || '/api/stats';
        this.enabled = config.enabled !== false;
        this.trackVisitors = config.trackVisitors !== false;
        this.updateInterval = config.updateInterval || 30000;
        
        this.statsData = null;
        this.updateTimer = null;
        
        if (this.enabled) {
            this.init();
        }
    }

    async init() {
        console.log('WebStats: Initializing...');
        
        // Track this visit
        if (this.trackVisitors) {
            await this.trackVisit();
        }
        
        // Load & display stats
        await this.fetchStats();
        this.renderStats();
        
        // Auto-refresh
        this.startAutoRefresh();
        
        console.log('WebStats: Ready');
    }

    async trackVisit() {
        try {
            const visitData = {
                page: window.location.pathname,
                referrer: document.referrer || 'direct',
                device: this.detectDevice(),
                userAgent: navigator.userAgent,
                timestamp: new Date().toISOString()
            };

            const response = await fetch(`${this.apiEndpoint}`, {
                method: 'POST',                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(visitData),
                mode: 'cors'
            });

            const result = await response.json();
            console.log('WebStats: Visit tracked', result);
            return result;
        } catch (error) {
            console.warn('WebStats: Track failed (offline/demo mode)', error);
            // Fallback: use local data
            return { success: true, demo: true };
        }
    }

    async fetchStats() {
        try {
            const response = await fetch(`${this.apiEndpoint}?page=${window.location.pathname}`, {
                method: 'GET',
                mode: 'cors'
            });
            
            const result = await response.json();
            if (result.success) {
                this.statsData = result.data;
                return this.statsData;
            }
        } catch (error) {
            console.warn('WebStats: Fetch failed, using demo data');
            // Demo data for offline/testing
            this.statsData = this.getDemoData();
            return this.statsData;
        }
    }

    getDemoData() {
        return {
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
            referrers: {                direct: 456, google: 389, github: 234, instagram: 123, other: 45
            },
            devices: {
                desktop: 678, mobile: 445, tablet: 124
            },
            lastUpdated: new Date().toISOString()
        };
    }

    renderStats() {
        if (!this.statsData) return;

        const { visitors, pages, referrers, devices } = this.statsData;

        // Update visitor counters
        this.updateCounter('stat-total', visitors.total);
        this.updateCounter('stat-unique', visitors.unique);
        this.updateCounter('stat-today', visitors.today);
        this.updateCounter('stat-week', visitors.thisWeek);

        // Update device chart
        this.renderDeviceChart(devices);
        
        // Update referrer list
        this.renderReferrers(referrers);
        
        // Update last updated time
        const lastUpdate = document.getElementById('stat-last-update');
        if (lastUpdate && this.statsData.lastUpdated) {
            lastUpdate.textContent = new Date(this.statsData.lastUpdated).toLocaleTimeString('id-ID');
        }
    }

    updateCounter(elementId, value) {
        const el = document.getElementById(elementId);
        if (!el) return;
        
        // Animated counter
        const duration = 1000;
        const start = parseInt(el.textContent) || 0;
        const end = value;
        const range = end - start;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // Ease out cubic
            el.textContent = Math.floor(start + range * eased).toLocaleString('id-ID');
            
            if (progress < 1) {                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }

    renderDeviceChart(devices) {
        const container = document.getElementById('device-chart');
        if (!container) return;

        const total = Object.values(devices).reduce((a, b) => a + b, 0);
        const colors = { desktop: '#00ffff', mobile: '#ff0055', tablet: '#ffd93d' };
        
        let html = '';
        Object.entries(devices).forEach(([device, count]) => {
            const percent = ((count / total) * 100).toFixed(1);
            html += `
                <div class="device-item">
                    <div class="device-info">
                        <i class="fas fa-${device === 'mobile' ? 'mobile-alt' : device === 'tablet' ? 'tablet-alt' : 'desktop'}"></i>
                        <span>${device.charAt(0).toUpperCase() + device.slice(1)}</span>
                    </div>
                    <div class="device-bar">
                        <div class="device-fill" style="width: ${percent}%; background: ${colors[device]}"></div>
                    </div>
                    <span class="device-percent">${percent}%</span>
                </div>
            `;
        });
        container.innerHTML = html;
    }

    renderReferrers(referrers) {
        const container = document.getElementById('referrer-list');
        if (!container) return;

        const sorted = Object.entries(referrers)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        let html = '';
        sorted.forEach(([source, count]) => {
            const icon = this.getReferrerIcon(source);
            html += `
                <div class="referrer-item">
                    <i class="${icon}"></i>
                    <span>${source === 'direct' ? 'Direct Access' : source}</span>
                    <span class="referrer-count">${count.toLocaleString('id-ID')}</span>
                </div>
            `;        });
        container.innerHTML = html;
    }

    getReferrerIcon(source) {
        const icons = {
            'direct': 'fa-solid fa-bolt',
            'google': 'fa-brands fa-google',
            'github': 'fa-brands fa-github',
            'instagram': 'fa-brands fa-instagram',
            'facebook': 'fa-brands fa-facebook',
            'twitter': 'fa-brands fa-twitter'
        };
        return icons[source] || 'fa-solid fa-link';
    }

    detectDevice() {
        const ua = navigator.userAgent;
        if (/tablet|ipad|playbook|silk|(android(?!.*mobi))/i.test(ua)) return 'tablet';
        if (/mobi|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua)) return 'mobile';
        return 'desktop';
    }

    startAutoRefresh() {
        if (this.updateTimer) clearInterval(this.updateTimer);
        
        this.updateTimer = setInterval(async () => {
            await this.fetchStats();
            this.renderStats();
        }, this.updateInterval);
    }

    stopAutoRefresh() {
        if (this.updateTimer) {
            clearInterval(this.updateTimer);
            this.updateTimer = null;
        }
    }

    destroy() {
        this.stopAutoRefresh();
        this.statsData = null;
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WebStats;
}