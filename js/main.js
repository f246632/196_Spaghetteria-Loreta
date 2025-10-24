/**
 * SPAGHETTERIA LORETA - MAIN JAVASCRIPT
 * Interactive features for the restaurant website
 */

// ========================================
// UTILITY FUNCTIONS
// ========================================

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Debounce function for performance
const debounce = (func, wait = 10) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// ========================================
// NAVIGATION
// ========================================

class Navigation {
    constructor() {
        this.navbar = $('#navbar');
        this.navToggle = $('#navToggle');
        this.navMenu = $('#navMenu');
        this.navLinks = $$('.nav-link');

        this.init();
    }

    init() {
        // Scroll effect
        window.addEventListener('scroll', debounce(() => this.handleScroll(), 10));

        // Mobile menu toggle
        this.navToggle?.addEventListener('click', () => this.toggleMenu());

        // Smooth scroll and active link
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleLinkClick(e, link));
        });

        // Close menu on outside click
        document.addEventListener('click', (e) => this.handleOutsideClick(e));

        // Set active link on scroll
        window.addEventListener('scroll', debounce(() => this.setActiveLink(), 100));
    }

    handleScroll() {
        if (window.scrollY > 100) {
            this.navbar.classList.add('scrolled');
        } else {
            this.navbar.classList.remove('scrolled');
        }
    }

    toggleMenu() {
        this.navMenu.classList.toggle('active');

        // Animate toggle button
        const spans = this.navToggle.querySelectorAll('span');
        spans[0].style.transform = this.navMenu.classList.contains('active')
            ? 'rotate(45deg) translateY(8px)' : '';
        spans[1].style.opacity = this.navMenu.classList.contains('active') ? '0' : '1';
        spans[2].style.transform = this.navMenu.classList.contains('active')
            ? 'rotate(-45deg) translateY(-8px)' : '';
    }

    handleLinkClick(e, link) {
        e.preventDefault();
        const targetId = link.getAttribute('href');

        if (targetId.startsWith('#')) {
            const target = $(targetId);
            if (target) {
                const navHeight = this.navbar.offsetHeight;
                const targetPosition = target.offsetTop - navHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                // Close mobile menu
                if (this.navMenu.classList.contains('active')) {
                    this.toggleMenu();
                }
            }
        }
    }

    handleOutsideClick(e) {
        if (this.navMenu.classList.contains('active') &&
            !this.navMenu.contains(e.target) &&
            !this.navToggle.contains(e.target)) {
            this.toggleMenu();
        }
    }

    setActiveLink() {
        let current = '';
        const sections = $$('section[id]');
        const navHeight = this.navbar.offsetHeight;

        sections.forEach(section => {
            const sectionTop = section.offsetTop - navHeight - 100;
            const sectionHeight = section.offsetHeight;

            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        this.navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }
}

// ========================================
// GALLERY & LIGHTBOX
// ========================================

class Gallery {
    constructor() {
        this.galleryItems = $$('.gallery-item');
        this.lightbox = $('#lightbox');
        this.lightboxImage = $('#lightboxImage');
        this.lightboxClose = $('#lightboxClose');
        this.lightboxPrev = $('#lightboxPrev');
        this.lightboxNext = $('#lightboxNext');
        this.currentIndex = 0;
        this.images = [];

        this.init();
    }

    init() {
        // Collect all gallery images
        this.galleryItems.forEach((item, index) => {
            const img = item.querySelector('img');
            if (img) {
                this.images.push({
                    src: img.src,
                    alt: img.alt
                });

                item.addEventListener('click', () => this.openLightbox(index));
            }
        });

        // Lightbox controls
        this.lightboxClose?.addEventListener('click', () => this.closeLightbox());
        this.lightboxPrev?.addEventListener('click', () => this.prevImage());
        this.lightboxNext?.addEventListener('click', () => this.nextImage());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Close on background click
        this.lightbox?.addEventListener('click', (e) => {
            if (e.target === this.lightbox) {
                this.closeLightbox();
            }
        });
    }

    openLightbox(index) {
        this.currentIndex = index;
        this.showImage();
        this.lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeLightbox() {
        this.lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    showImage() {
        if (this.images[this.currentIndex]) {
            this.lightboxImage.src = this.images[this.currentIndex].src;
            this.lightboxImage.alt = this.images[this.currentIndex].alt;
        }
    }

    nextImage() {
        this.currentIndex = (this.currentIndex + 1) % this.images.length;
        this.showImage();
    }

    prevImage() {
        this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
        this.showImage();
    }

    handleKeyboard(e) {
        if (!this.lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                this.closeLightbox();
                break;
            case 'ArrowRight':
                this.nextImage();
                break;
            case 'ArrowLeft':
                this.prevImage();
                break;
        }
    }
}

// ========================================
// SCROLL TO TOP
// ========================================

class ScrollToTop {
    constructor() {
        this.button = $('#scrollTop');
        this.init();
    }

    init() {
        if (!this.button) return;

        window.addEventListener('scroll', debounce(() => this.toggleVisibility(), 10));
        this.button.addEventListener('click', () => this.scrollToTop());
    }

    toggleVisibility() {
        if (window.scrollY > 500) {
            this.button.classList.add('visible');
        } else {
            this.button.classList.remove('visible');
        }
    }

    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

// ========================================
// CONTACT FORM
// ========================================

class ContactForm {
    constructor() {
        this.form = $('#contactForm');
        this.messageDiv = $('#formMessage');
        this.init();
    }

    init() {
        if (!this.form) return;

        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    async handleSubmit(e) {
        e.preventDefault();

        const formData = new FormData(this.form);
        const data = Object.fromEntries(formData.entries());

        // Client-side validation
        if (!this.validateForm(data)) {
            this.showMessage('Bitte füllen Sie alle Pflichtfelder aus.', 'error');
            return;
        }

        // Show success message (in production, send to backend)
        this.showMessage(
            'Vielen Dank für Ihre Nachricht! Wir werden uns so schnell wie möglich bei Ihnen melden.',
            'success'
        );

        this.form.reset();

        // Auto-hide message after 5 seconds
        setTimeout(() => {
            this.hideMessage();
        }, 5000);
    }

    validateForm(data) {
        return data.name && data.email && data.message &&
               this.validateEmail(data.email);
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    showMessage(text, type) {
        this.messageDiv.textContent = text;
        this.messageDiv.className = `form-message ${type}`;
        this.messageDiv.style.display = 'block';
    }

    hideMessage() {
        this.messageDiv.style.display = 'none';
    }
}

// ========================================
// INTERSECTION OBSERVER (Scroll Animations)
// ========================================

class ScrollAnimations {
    constructor() {
        this.observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        this.init();
    }

    init() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                }
            });
        }, this.observerOptions);

        // Observe elements
        const animatedElements = $$('.feature-card, .menu-category, .gallery-item, .review-card, .info-card, .contact-card');
        animatedElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }
}

// Add fade-in styles dynamically
const style = document.createElement('style');
style.textContent = `
    .fade-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
`;
document.head.appendChild(style);

// ========================================
// LAZY LOADING IMAGES
// ========================================

class LazyLoader {
    constructor() {
        this.images = $$('img[loading="lazy"]');
        this.init();
    }

    init() {
        if ('loading' in HTMLImageElement.prototype) {
            // Browser supports native lazy loading
            return;
        }

        // Fallback for browsers that don't support lazy loading
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    imageObserver.unobserve(img);
                }
            });
        });

        this.images.forEach(img => imageObserver.observe(img));
    }
}

// ========================================
// HERO PARALLAX EFFECT
// ========================================

class ParallaxEffect {
    constructor() {
        this.hero = $('.hero');
        this.heroImage = $('.hero-image img');
        this.init();
    }

    init() {
        if (!this.hero || !this.heroImage) return;

        window.addEventListener('scroll', debounce(() => {
            const scrolled = window.scrollY;
            const heroHeight = this.hero.offsetHeight;

            if (scrolled < heroHeight) {
                const parallaxSpeed = 0.5;
                this.heroImage.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
            }
        }, 5));
    }
}

// ========================================
// EXTERNAL LINKS
// ========================================

class ExternalLinks {
    constructor() {
        this.init();
    }

    init() {
        const externalLinks = $$('a[href^="http"]');
        externalLinks.forEach(link => {
            if (!link.hostname.includes(window.location.hostname)) {
                link.setAttribute('target', '_blank');
                link.setAttribute('rel', 'noopener noreferrer');
            }
        });
    }
}

// ========================================
// CURRENT TIME & OPENING STATUS
// ========================================

class OpeningStatus {
    constructor() {
        this.init();
    }

    init() {
        // Restaurant is open 11:30 - 23:00 every day
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const currentTime = hours + minutes / 60;

        const openTime = 11.5; // 11:30
        const closeTime = 23; // 23:00

        const isOpen = currentTime >= openTime && currentTime < closeTime;

        // Could add a visual indicator if needed
        console.log(`Restaurant is currently ${isOpen ? 'OPEN' : 'CLOSED'}`);
    }
}

// ========================================
// PERFORMANCE MONITORING
// ========================================

class PerformanceMonitor {
    constructor() {
        this.init();
    }

    init() {
        if ('performance' in window) {
            window.addEventListener('load', () => {
                const perfData = window.performance.timing;
                const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
                console.log(`Page loaded in ${pageLoadTime}ms`);
            });
        }
    }
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🍝 Spaghetteria Loreta - Website Initialized');

    // Initialize all components
    new Navigation();
    new Gallery();
    new ScrollToTop();
    new ContactForm();
    new ScrollAnimations();
    new LazyLoader();
    new ParallaxEffect();
    new ExternalLinks();
    new OpeningStatus();
    new PerformanceMonitor();

    console.log('✨ All features loaded successfully');
});

// ========================================
// ACCESSIBILITY ENHANCEMENTS
// ========================================

// Skip to main content
const skipLink = document.createElement('a');
skipLink.href = '#main';
skipLink.textContent = 'Skip to main content';
skipLink.className = 'skip-link';
skipLink.style.cssText = `
    position: absolute;
    top: -40px;
    left: 0;
    background: #000;
    color: #fff;
    padding: 8px;
    z-index: 10000;
    transition: top 0.3s;
`;
skipLink.addEventListener('focus', () => {
    skipLink.style.top = '0';
});
skipLink.addEventListener('blur', () => {
    skipLink.style.top = '-40px';
});
document.body.insertBefore(skipLink, document.body.firstChild);

// ========================================
// SERVICE WORKER (PWA - Optional)
// ========================================

if ('serviceWorker' in navigator) {
    // Uncomment to enable PWA features
    // navigator.serviceWorker.register('/sw.js')
    //     .then(reg => console.log('Service Worker registered'))
    //     .catch(err => console.log('Service Worker registration failed'));
}

// ========================================
// ERROR HANDLING
// ========================================

window.addEventListener('error', (e) => {
    console.error('Global error:', e.message);
    // In production, send to error tracking service
});

// ========================================
// EXPORTS (if needed for modules)
// ========================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Navigation,
        Gallery,
        ScrollToTop,
        ContactForm
    };
}
