/**
 * KEVIN CP - Main Application Entry Point
 * Initializes all modules and handles global interactions
 */

// Import modules (will work with bundler or script tags)
// For direct browser usage, modules are loaded via script tags in HTML

class PortfolioApp {
    constructor() {
        this.config = window.CONFIG;
        this.modules = {};
        
        this.init();
    }

    async init() {
        console.log(`🚀 ${this.config.name} Portfolio v2.0 initializing...`);
        
        // Wait for DOM
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        // Load config data into DOM
        this.loadConfig();
        
        // Initialize modules
        this.initBackground3D();
        this.initSkillsSlider();
        this.initWebStats();
        this.initScrollAnimations();
        this.initContactLinks();
        
        // Setup global interactions
        this.bindGlobalEvents();
        
        console.log('✅ Portfolio ready');
    }

    loadConfig() {
        // About section
        const els = {
            name: document.getElementById('name-display'),
            role: document.getElementById('role-display'),
            desc: document.getElementById('desc-display'),            avatar: document.getElementById('avatar-img')
        };
        
        if (els.name) els.name.textContent = this.config.name;
        if (els.role) els.role.textContent = this.config.role;
        if (els.desc) els.desc.textContent = this.config.description;
        if (els.avatar) els.avatar.src = this.config.avatar;

        // Social links
        Object.entries(this.config.socials).forEach(([key, data]) => {
            const link = document.getElementById(`link-${key}`);
            if (link && data) {
                if (data.url) link.href = data.url;
                if (data.number) link.href = `https://wa.me/${data.number}`;
                if (data.address) link.href = `mailto:${data.address}`;
                if (data.icon) {
                    const icon = link.querySelector('i');
                    if (icon) icon.className = data.icon;
                }
                if (data.label) {
                    const text = link.querySelector('span');
                    if (text) text.textContent = data.label;
                }
            }
        });

        // Render skills
        this.renderSkills();
        
        // Update meta
        if (this.config.meta) {
            document.title = this.config.meta.title;
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) metaDesc.content = this.config.meta.description;
        }
    }

    renderSkills() {
        const container = document.getElementById('skills-container');
        if (!container) return;

        let html = '';
        this.config.skills.forEach((skill, index) => {
            html += `
                <div class="skill-card" data-category="${skill.category}" style="display:none">
                    <div class="skill-icon" style="color: ${skill.color}">
                        <i class="${skill.icon}"></i>
                    </div>
                    <div class="skill-info">
                        <h3>${skill.name}</h3>                        <span class="skill-level">${skill.level}%</span>
                    </div>
                    <div class="progress-wrapper">
                        <div class="progress-bar">
                            <div class="progress-fill" data-value="${skill.level}"></div>
                        </div>
                    </div>
                    <div class="skill-grid-lines"></div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }

    initBackground3D() {
        if (typeof Background3D !== 'undefined') {
            this.modules.background = new Background3D('bg-canvas', {
                particleCount: 1500,
                particleSize: 0.12,
                mouseInfluence: true
            });
        }
    }

    initSkillsSlider() {
        if (typeof SkillsSlider !== 'undefined') {
            this.modules.slider = new SkillsSlider('#skills-container', 5);
        }
    }

    initWebStats() {
        if (typeof WebStats !== 'undefined' && this.config.stats?.enabled) {
            this.modules.stats = new WebStats(this.config.stats);
        }
    }

    initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    
                    // Animate progress bars
                    if (entry.target.classList.contains('skill-card')) {
                        const fill = entry.target.querySelector('.progress-fill');
                        if (fill) {
                            setTimeout(() => {
                                fill.style.width = `${fill.dataset.value}%`;
                            }, 200);                        }
                    }
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        document.querySelectorAll('.reveal, .skill-card').forEach(el => {
            observer.observe(el);
        });
    }

    initContactLinks() {
        // Add hover effects and tracking
        document.querySelectorAll('.contact-btn').forEach(btn => {
            btn.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-3px)';
            });
            btn.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
            });
        });
    }

    bindGlobalEvents() {
        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K: Focus search (future feature)
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                console.log('Search shortcut pressed');
            }
        });

        // Hide loading state
        window.addEventListener('load', () => {
            document.body.classList.add('loaded');
        });
    }
    // Public API
    refresh() {
        this.modules.slider?.refresh();
        this.modules.stats?.fetchStats().then(() => {
            this.modules.stats?.renderStats();
        });
    }
}

// Initialize app when scripts are loaded
if (typeof CONFIG !== 'undefined') {
    window.app = new PortfolioApp();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PortfolioApp;
}