/**
 * KEVIN CP - Skills Slider Module
 * Modern slider with 5 items per slide, navigation & pagination
 */

class SkillsSlider {
    constructor(containerSelector, itemsPerPage = 5) {
        this.container = document.querySelector(containerSelector);
        this.itemsPerPage = itemsPerPage;
        this.currentIndex = 0;
        this.skills = [];
        this.totalPages = 0;
        
        this.init();
    }

    init() {
        if (!this.container) {
            console.error('SkillsSlider: Container not found');
            return;
        }

        this.skills = Array.from(this.container.querySelectorAll('.skill-card'));
        this.totalPages = Math.ceil(this.skills.length / this.itemsPerPage);
        
        this.renderControls();
        this.updateSlider();
        this.bindEvents();
        
        console.log(`SkillsSlider: Initialized with ${this.skills.length} skills, ${this.totalPages} pages`);
    }

    renderControls() {
        // Create controls wrapper
        const controls = document.createElement('div');
        controls.className = 'slider-controls';
        controls.innerHTML = `
            <button class="slider-btn slider-btn-prev" aria-label="Previous slide">
                <i class="fas fa-chevron-left"></i>
            </button>
            <div class="slider-pagination">
                <span class="pagination-current">1</span>
                <span class="pagination-separator">/</span>
                <span class="pagination-total">${this.totalPages}</span>
            </div>
            <button class="slider-btn slider-btn-next" aria-label="Next slide">
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
                this.container.parentNode.insertBefore(controls, this.container.nextSibling);
        
        // Cache elements
        this.btnPrev = controls.querySelector('.slider-btn-prev');
        this.btnNext = controls.querySelector('.slider-btn-next');
        this.pageCurrent = controls.querySelector('.pagination-current');
    }

    updateSlider() {
        const startIndex = this.currentIndex * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        
        // Hide all, show current page
        this.skills.forEach((skill, index) => {
            if (index >= startIndex && index < endIndex) {
                skill.style.display = 'flex';
                skill.classList.add('active');
            } else {
                skill.style.display = 'none';
                skill.classList.remove('active');
            }
        });
        
        // Update pagination
        this.pageCurrent.textContent = this.currentIndex + 1;
        
        // Update button states
        this.btnPrev.disabled = this.currentIndex === 0;
        this.btnNext.disabled = this.currentIndex >= this.totalPages - 1;
        
        // Trigger animation for visible items
        this.animateVisibleItems(startIndex, endIndex);
    }

    animateVisibleItems(start, end) {
        const visible = this.skills.slice(start, end);
        visible.forEach((item, idx) => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
            item.style.transition = 'none';
            
            setTimeout(() => {
                item.style.transition = 'all 0.4s ease';
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            }, idx * 100);
        });
    }

    goToPage(pageIndex) {        if (pageIndex < 0 || pageIndex >= this.totalPages) return;
        this.currentIndex = pageIndex;
        this.updateSlider();
    }

    next() {
        if (this.currentIndex < this.totalPages - 1) {
            this.currentIndex++;
            this.updateSlider();
        }
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateSlider();
        }
    }

    bindEvents() {
        this.btnPrev.addEventListener('click', () => this.prev());
        this.btnNext.addEventListener('click', () => this.next());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.container.matches(':hover')) {
                if (e.key === 'ArrowLeft') this.prev();
                if (e.key === 'ArrowRight') this.next();
            }
        });
        
        // Touch swipe support
        let touchStartX = 0;
        this.container.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        });
        
        this.container.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            const diff = touchStartX - touchEndX;
            
            if (Math.abs(diff) > 50) {
                if (diff > 0) this.next();
                else this.prev();
            }
        });
    }

    // Public API
    refresh() {        this.skills = Array.from(this.container.querySelectorAll('.skill-card'));
        this.totalPages = Math.ceil(this.skills.length / this.itemsPerPage);
        this.currentIndex = 0;
        this.updateSlider();
    }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SkillsSlider;
}