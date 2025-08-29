/**
 * Animation Controller for ROG Flow Z13 2025 Website
 * Handles scroll-triggered animations, parallax effects, and interactive animations
 */

class AnimationController {
    constructor() {
        this.observers = new Map();
        this.animatedElements = new Set();
        this.scrollPosition = 0;
        this.rafId = null;
        this.isAnimating = false;
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        this.init();
    }

    init() {
        this.setupIntersectionObservers();
        this.setupScrollAnimations();
        this.setupParallaxEffects();
        this.setupHoverAnimations();
        this.createParticleSystem();
        this.bindEvents();
    }

    bindEvents() {
        window.addEventListener('scroll', this.throttle(this.handleScroll.bind(this), 16));
        window.addEventListener('resize', this.throttle(this.handleResize.bind(this), 250));
        
        // Reduced motion preference change
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            this.reducedMotion = e.matches;
            if (this.reducedMotion) {
                this.disableAnimations();
            } else {
                this.enableAnimations();
            }
        });
    }

    setupIntersectionObservers() {
        // Main content observer
        const contentObserver = new IntersectionObserver(
            this.handleIntersection.bind(this),
            {
                threshold: [0.1, 0.3, 0.5, 0.7, 1.0],
                rootMargin: '-10% 0px -10% 0px'
            }
        );

        // Observe all animatable elements
        const animatableElements = document.querySelectorAll(
            '[data-aos], .feature-card, .performance-card, .improvement-item, ' +
            '.thermal-item, .display-feature, .award-item, .support-item, ' +
            '.gallery-item, .specs-table'
        );

        animatableElements.forEach(element => {
            contentObserver.observe(element);
        });

        this.observers.set('content', contentObserver);

        // Hero elements observer
        const heroObserver = new IntersectionObserver(
            this.handleHeroIntersection.bind(this),
            { threshold: [0.2, 0.5, 0.8] }
        );

        const heroElements = document.querySelectorAll('.hero-section, .hero-content > *');
        heroElements.forEach(element => {
            heroObserver.observe(element);
        });

        this.observers.set('hero', heroObserver);
    }

    handleIntersection(entries) {
        if (this.reducedMotion) return;

        entries.forEach(entry => {
            const element = entry.target;
            const isVisible = entry.isIntersecting;

            if (isVisible && !this.animatedElements.has(element)) {
                this.animateElement(element, entry.intersectionRatio);
                this.animatedElements.add(element);
            } else if (!isVisible && entry.intersectionRatio === 0) {
                // Reset animation for elements that go out of view completely
                this.resetElement(element);
                this.animatedElements.delete(element);
            }
        });
    }

    handleHeroIntersection(entries) {
        entries.forEach(entry => {
            const element = entry.target;
            const ratio = entry.intersectionRatio;

            if (element.classList.contains('hero-section')) {
                this.updateHeroParallax(ratio);
            }
        });
    }

    animateElement(element, ratio = 1) {
        if (this.reducedMotion) {
            element.style.opacity = '1';
            element.style.transform = 'none';
            return;
        }

        // Get animation type from data attribute or class
        const animationType = element.getAttribute('data-aos') || this.getDefaultAnimation(element);
        const delay = parseInt(element.getAttribute('data-aos-delay')) || 0;
        const duration = parseInt(element.getAttribute('data-aos-duration')) || 800;

        // Apply animation after delay
        setTimeout(() => {
            this.applyAnimation(element, animationType, duration, ratio);
        }, delay);
    }

    getDefaultAnimation(element) {
        if (element.classList.contains('feature-card')) return 'fade-up';
        if (element.classList.contains('performance-card')) return 'scale-in';
        if (element.classList.contains('award-item')) return 'bounce-in';
        if (element.classList.contains('gallery-item')) return 'zoom-in';
        if (element.classList.contains('specs-table')) return 'slide-right';
        return 'fade-up';
    }

    applyAnimation(element, type, duration, ratio) {
        element.style.transition = `all ${duration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        element.classList.add('animate-in');

        switch (type) {
            case 'fade-up':
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
                break;
            
            case 'fade-down':
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
                break;
            
            case 'fade-left':
                element.style.opacity = '1';
                element.style.transform = 'translateX(0)';
                break;
            
            case 'fade-right':
                element.style.opacity = '1';
                element.style.transform = 'translateX(0)';
                break;
            
            case 'scale-in':
                element.style.opacity = '1';
                element.style.transform = 'scale(1)';
                break;
            
            case 'zoom-in':
                element.style.opacity = '1';
                element.style.transform = 'scale(1)';
                break;
            
            case 'bounce-in':
                element.style.opacity = '1';
                element.style.transform = 'scale(1)';
                element.style.animation = `bounceIn ${duration}ms ease-out`;
                break;
            
            case 'slide-right':
                element.style.opacity = '1';
                element.style.transform = 'translateX(0)';
                break;
            
            case 'rotate-in':
                element.style.opacity = '1';
                element.style.transform = 'rotate(0deg) scale(1)';
                break;
        }

        // Add glow effect for ROG elements
        if (element.classList.contains('rog-glow') || 
            element.textContent.toLowerCase().includes('rog')) {
            this.addRogGlowEffect(element);
        }
    }

    resetElement(element) {
        if (this.reducedMotion) return;

        element.classList.remove('animate-in');
        
        // Reset to initial state
        const animationType = element.getAttribute('data-aos') || this.getDefaultAnimation(element);
        
        switch (animationType) {
            case 'fade-up':
                element.style.opacity = '0';
                element.style.transform = 'translateY(30px)';
                break;
            
            case 'fade-down':
                element.style.opacity = '0';
                element.style.transform = 'translateY(-30px)';
                break;
            
            case 'fade-left':
                element.style.opacity = '0';
                element.style.transform = 'translateX(30px)';
                break;
            
            case 'fade-right':
                element.style.opacity = '0';
                element.style.transform = 'translateX(-30px)';
                break;
            
            case 'scale-in':
            case 'zoom-in':
                element.style.opacity = '0';
                element.style.transform = 'scale(0.9)';
                break;
            
            case 'bounce-in':
                element.style.opacity = '0';
                element.style.transform = 'scale(0.3)';
                break;
            
            case 'slide-right':
                element.style.opacity = '0';
                element.style.transform = 'translateX(-100%)';
                break;
            
            case 'rotate-in':
                element.style.opacity = '0';
                element.style.transform = 'rotate(-10deg) scale(0.9)';
                break;
        }
    }

    setupScrollAnimations() {
        // Initialize elements with their starting states
        const elements = document.querySelectorAll('[data-aos], .animate-on-scroll');
        
        elements.forEach(element => {
            if (!this.reducedMotion) {
                this.resetElement(element);
            }
        });
    }

    setupParallaxEffects() {
        if (this.reducedMotion) return;

        this.parallaxElements = document.querySelectorAll('.parallax-element');
        
        // Create parallax backgrounds
        this.createParallaxBackgrounds();
    }

    createParallaxBackgrounds() {
        const sections = document.querySelectorAll('section');
        
        sections.forEach(section => {
            if (section.classList.contains('performance-section') ||
                section.classList.contains('thermal-section')) {
                this.addParallaxBackground(section);
            }
        });
    }

    addParallaxBackground(section) {
        const parallaxBg = document.createElement('div');
        parallaxBg.className = 'parallax-bg';
        parallaxBg.innerHTML = this.generateCircuitPattern();
        section.appendChild(parallaxBg);
    }

    generateCircuitPattern() {
        return `
            <svg class="circuit-pattern" viewBox="0 0 1920 1080">
                <defs>
                    <pattern id="circuit" patternUnits="userSpaceOnUse" width="100" height="100">
                        <path d="M0 50h20v10h60v-10h20" stroke="#ff6600" stroke-width="2" fill="none" opacity="0.3"/>
                        <path d="M50 0v20h10v60h-10v20" stroke="#ff6600" stroke-width="2" fill="none" opacity="0.3"/>
                        <circle cx="50" cy="50" r="3" fill="#ff6600" opacity="0.5"/>
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#circuit)"/>
            </svg>
        `;
    }

    handleScroll() {
        this.scrollPosition = window.pageYOffset;
        
        if (!this.isAnimating && !this.reducedMotion) {
            this.isAnimating = true;
            this.rafId = requestAnimationFrame(() => {
                this.updateParallaxElements();
                this.updateProgressIndicators();
                this.isAnimating = false;
            });
        }
    }

    updateParallaxElements() {
        if (this.parallaxElements) {
            this.parallaxElements.forEach(element => {
                const speed = parseFloat(element.getAttribute('data-speed')) || 0.5;
                const yPos = -(this.scrollPosition * speed);
                element.style.transform = `translate3d(0, ${yPos}px, 0)`;
            });
        }

        // Update circuit patterns
        const circuitPatterns = document.querySelectorAll('.circuit-pattern');
        circuitPatterns.forEach(pattern => {
            const rotation = this.scrollPosition * 0.1;
            pattern.style.transform = `rotate(${rotation}deg)`;
        });
    }

    updateHeroParallax(ratio) {
        if (this.reducedMotion) return;

        const heroContent = document.querySelector('.hero-content');
        const heroVideo = document.querySelector('.hero-video');
        
        if (heroContent) {
            const translateY = (1 - ratio) * 50;
            heroContent.style.transform = `translateY(${translateY}px)`;
        }

        if (heroVideo) {
            const scale = 1 + ((1 - ratio) * 0.1);
            heroVideo.style.transform = `scale(${scale})`;
        }
    }

    updateProgressIndicators() {
        const sections = document.querySelectorAll('section[id]');
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (this.scrollPosition / totalHeight) * 100;

        // Update any progress bars
        const progressBars = document.querySelectorAll('.progress-bar');
        progressBars.forEach(bar => {
            bar.style.width = `${Math.min(progress, 100)}%`;
        });
    }

    setupHoverAnimations() {
        // Feature cards hover effects
        this.setupFeatureCardAnimations();
        
        // Button hover effects
        this.setupButtonAnimations();
        
        // Gallery hover effects
        this.setupGalleryAnimations();
    }

    setupFeatureCardAnimations() {
        const cards = document.querySelectorAll('.feature-card, .performance-card, .improvement-item');
        
        cards.forEach(card => {
            if (this.reducedMotion) return;

            card.addEventListener('mouseenter', () => {
                this.animateCardHover(card, true);
            });

            card.addEventListener('mouseleave', () => {
                this.animateCardHover(card, false);
            });
        });
    }

    animateCardHover(card, isHover) {
        if (this.reducedMotion) return;

        const scale = isHover ? 'scale(1.02)' : 'scale(1)';
        const shadow = isHover ? '0 15px 40px rgba(255, 102, 0, 0.2)' : '0 5px 15px rgba(0, 0, 0, 0.1)';
        
        card.style.transform = scale;
        card.style.boxShadow = shadow;
        card.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';

        // Add glow effect
        if (isHover) {
            card.classList.add('card-hover-glow');
        } else {
            card.classList.remove('card-hover-glow');
        }
    }

    setupButtonAnimations() {
        const buttons = document.querySelectorAll('.btn-notify, .btn-notify-large');
        
        buttons.forEach(button => {
            if (this.reducedMotion) return;

            button.addEventListener('mouseenter', () => {
                this.animateButtonHover(button, true);
            });

            button.addEventListener('mouseleave', () => {
                this.animateButtonHover(button, false);
            });
        });
    }

    animateButtonHover(button, isHover) {
        if (this.reducedMotion) return;

        if (isHover) {
            button.style.transform = 'translateY(-2px) scale(1.05)';
            button.style.boxShadow = '0 10px 30px rgba(255, 102, 0, 0.4)';
        } else {
            button.style.transform = 'translateY(0) scale(1)';
            button.style.boxShadow = '0 5px 15px rgba(255, 102, 0, 0.2)';
        }
    }

    setupGalleryAnimations() {
        const galleryItems = document.querySelectorAll('.gallery-item');
        
        galleryItems.forEach(item => {
            if (this.reducedMotion) return;

            item.addEventListener('mouseenter', () => {
                this.animateGalleryHover(item, true);
            });

            item.addEventListener('mouseleave', () => {
                this.animateGalleryHover(item, false);
            });
        });
    }

    animateGalleryHover(item, isHover) {
        if (this.reducedMotion) return;

        const img = item.querySelector('img');
        const overlay = item.querySelector('.gallery-overlay');
        
        if (isHover) {
            item.style.transform = 'scale(1.05)';
            if (img) img.style.transform = 'scale(1.1)';
            if (overlay) overlay.style.opacity = '1';
        } else {
            item.style.transform = 'scale(1)';
            if (img) img.style.transform = 'scale(1)';
            if (overlay) overlay.style.opacity = '0';
        }
    }

    createParticleSystem() {
        if (this.reducedMotion) return;

        const particleContainer = document.createElement('div');
        particleContainer.className = 'particle-system';
        particleContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
            overflow: hidden;
        `;

        document.body.appendChild(particleContainer);

        // Create particles
        for (let i = 0; i < 20; i++) {
            this.createParticle(particleContainer, i);
        }
    }

    createParticle(container, index) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: #ff6600;
            border-radius: 50%;
            opacity: 0.7;
            animation: particleFloat ${8 + Math.random() * 4}s linear infinite;
            animation-delay: ${index * 0.5}s;
            left: ${Math.random() * 100}%;
            box-shadow: 0 0 10px #ff6600;
        `;

        container.appendChild(particle);
    }

    addRogGlowEffect(element) {
        if (this.reducedMotion) return;

        element.style.textShadow = `
            0 0 5px #ff6600,
            0 0 10px #ff6600,
            0 0 15px #ff6600,
            0 0 20px #ff6600
        `;
        
        element.style.animation = 'rogGlow 2s ease-in-out infinite alternate';
    }

    // Text animation effects
    animateText(element, text, speed = 100) {
        if (this.reducedMotion) {
            element.textContent = text;
            return;
        }

        element.textContent = '';
        let index = 0;

        const typeChar = () => {
            if (index < text.length) {
                element.textContent += text.charAt(index);
                index++;
                setTimeout(typeChar, speed);
            }
        };

        typeChar();
    }

    // Stagger animation for multiple elements
    staggerAnimate(elements, delay = 100) {
        if (this.reducedMotion) return;

        elements.forEach((element, index) => {
            setTimeout(() => {
                this.animateElement(element);
            }, index * delay);
        });
    }

    handleResize() {
        // Recalculate positions and update animations
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
        }
        
        this.updateParallaxElements();
    }

    disableAnimations() {
        // Stop all animations and show final states
        const animatedElements = document.querySelectorAll('.animate-in, [data-aos]');
        
        animatedElements.forEach(element => {
            element.style.opacity = '1';
            element.style.transform = 'none';
            element.style.animation = 'none';
        });

        // Stop particle system
        const particleSystem = document.querySelector('.particle-system');
        if (particleSystem) {
            particleSystem.style.display = 'none';
        }
    }

    enableAnimations() {
        // Re-enable animations
        const particleSystem = document.querySelector('.particle-system');
        if (particleSystem) {
            particleSystem.style.display = 'block';
        }

        // Reset and re-trigger animations
        this.animatedElements.clear();
        this.setupScrollAnimations();
    }

    // Utility function for throttling
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Clean up method
    destroy() {
        // Remove all observers
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();

        // Cancel any pending animations
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
        }

        // Remove event listeners
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('resize', this.handleResize);

        // Remove particle system
        const particleSystem = document.querySelector('.particle-system');
        if (particleSystem) {
            particleSystem.remove();
        }
    }
}

// Initialize animation controller when DOM is ready
let animationController;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        animationController = new AnimationController();
    });
} else {
    animationController = new AnimationController();
}

// Export for global use
window.AnimationController = AnimationController;
