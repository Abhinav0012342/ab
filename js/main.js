/**
 * Main JavaScript file for ROG Flow Z13 2025 Website
 * Handles page initialization, modals, and general functionality
 */

class ROGFlowZ13 {
    constructor() {
        this.isLoading = true;
        this.currentImageIndex = 0;
        this.galleryImages = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeComponents();
        this.loadOfflineMedia();
        this.hideLoadingScreen();
    }

    setupEventListeners() {
        // DOM Content Loaded
        document.addEventListener('DOMContentLoaded', () => {
            this.onDOMContentLoaded();
        });

        // Window Load
        window.addEventListener('load', () => {
            this.onWindowLoad();
        });

        // Window Resize
        window.addEventListener('resize', () => {
            this.onWindowResize();
        });

        // Scroll Events
        window.addEventListener('scroll', () => {
            this.onWindowScroll();
        });

        // Back to Top Button
        const backToTop = document.getElementById('back-to-top');
        if (backToTop) {
            backToTop.addEventListener('click', () => {
                this.scrollToTop();
            });
        }

        // Gallery Modal Events
        this.setupGalleryEvents();

        // Notify Form Events
        this.setupNotifyFormEvents();

        // Keyboard Events
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardEvents(e);
        });
    }

    onDOMContentLoaded() {
        console.log('ROG Flow Z13 - DOM Content Loaded');
        this.initializeAnimations();
        this.loadSpecifications();
        this.loadAwards();
        this.generateGallery();
    }

    onWindowLoad() {
        console.log('ROG Flow Z13 - Window Loaded');
        this.hideLoadingScreen();
        this.initializeHeroVideo();
    }

    onWindowResize() {
        // Handle responsive behavior
        this.updateNavigationLayout();
    }

    onWindowScroll() {
        this.updateNavigationState();
        this.updateBackToTopVisibility();
        this.handleScrollAnimations();
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    this.isLoading = false;
                }, 500);
            }, 2000);
        }
    }

    initializeComponents() {
        this.setupPriceDisplay();
        this.initializeCounters();
        this.setupImageLazyLoading();
    }

    setupPriceDisplay() {
        const priceElements = document.querySelectorAll('.price-current, .current-price');
        priceElements.forEach(element => {
            this.animatePrice(element);
        });
    }

    animatePrice(element) {
        const targetPrice = parseInt(element.textContent.replace(/[^0-9]/g, ''));
        const duration = 2000;
        const startTime = Date.now();
        const startPrice = 0;

        const animate = () => {
            const currentTime = Date.now();
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const currentPrice = Math.floor(startPrice + (targetPrice - startPrice) * this.easeOutExpo(progress));
            element.textContent = element.textContent.replace(/[\d,]+/, currentPrice.toLocaleString('en-IN'));

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    easeOutExpo(t) {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    initializeCounters() {
        const counters = document.querySelectorAll('.stat-value, .spec-value');
        
        const observerCallback = (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, {
            threshold: 0.5
        });

        counters.forEach(counter => {
            observer.observe(counter);
        });
    }

    animateCounter(element) {
        const text = element.textContent;
        const numbers = text.match(/[\d.]+/);
        if (!numbers) return;

        const targetNumber = parseFloat(numbers[0]);
        const isDecimal = text.includes('.');
        const suffix = text.replace(/[\d.]+/, '').trim();
        
        const duration = 1500;
        const startTime = Date.now();

        const animate = () => {
            const currentTime = Date.now();
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const currentNumber = targetNumber * this.easeOutExpo(progress);
            const displayNumber = isDecimal ? 
                currentNumber.toFixed(1) : 
                Math.floor(currentNumber);
            
            element.textContent = `${displayNumber}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    initializeHeroVideo() {
        const heroVideo = document.getElementById('hero-video');
        if (heroVideo) {
            // Create a fallback background if video fails
            heroVideo.addEventListener('error', () => {
                console.warn('Hero video failed to load, using fallback background');
                heroVideo.parentElement.style.background = `
                    linear-gradient(135deg, rgba(10, 10, 10, 0.9) 0%, rgba(26, 26, 26, 0.7) 100%),
                    url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"><rect width="100%" height="100%" fill="%23000"/><circle cx="960" cy="540" r="300" fill="%23ff6600" opacity="0.1"/></svg>')
                `;
                heroVideo.style.display = 'none';
            });

            // Try to load a placeholder video
            heroVideo.src = 'data:video/mp4;base64,AAAAHGZ0eXBtcDQyAAAAAG1wNDJpc29tYXZjMQAAAIRtZGF0AAAA';
        }
    }

    setupImageLazyLoading() {
        const images = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    loadOfflineMedia() {
        // Initialize offline media manager
        if (window.OfflineMediaManager) {
            const mediaManager = new OfflineMediaManager();
            mediaManager.preloadStockPhotos();
        }
    }

    // Gallery Functions
    setupGalleryEvents() {
        const modal = document.getElementById('image-modal');
        const modalImage = document.getElementById('modal-image');
        const closeBtn = modal?.querySelector('.close-modal');
        const prevBtn = document.getElementById('prev-image');
        const nextBtn = document.getElementById('next-image');

        // Close modal events
        closeBtn?.addEventListener('click', () => this.closeImageModal());
        modal?.addEventListener('click', (e) => {
            if (e.target === modal) this.closeImageModal();
        });

        // Navigation events
        prevBtn?.addEventListener('click', () => this.showPreviousImage());
        nextBtn?.addEventListener('click', () => this.showNextImage());

        // Gallery item clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.gallery-item')) {
                const galleryItem = e.target.closest('.gallery-item');
                const index = parseInt(galleryItem.dataset.index);
                this.openImageModal(index);
            }
        });
    }

    generateGallery() {
        const galleryGrid = document.getElementById('gallery-grid');
        if (!galleryGrid) return;

        // Use stock photos for gallery
        this.galleryImages = [
            'https://pixabay.com/get/ga84d5323fe441895d9896e9f0cd1c2acc0547c5fc607ce8f0560026e4059d634c0828ce512c79c1502b067c433d1463d3ba5b3fc1e1ea079a42722842011301a_1280.jpg',
            'https://pixabay.com/get/g4575d9fcdf228acc9ed1a02b9f6b658f51dd8a3e4c39cd9feb080406c4daf874ad68e780bf19e5178adb40f92a6b11133c9156413f5693ba5027fe56b7246a65_1280.jpg',
            'https://pixabay.com/get/g9d43387579fcbaae2e3c59e8cf3bfb20272bd82ed2d3b33175ba961cfb56719a2d65e758358dd7c5d1c896896cc10a02f2cf517fab025a159f90959546e4d571_1280.jpg',
            'https://pixabay.com/get/g60b5a72a7f036f5afe292c4d180e5623c45a9dafa9dfe93599c4f4e31bb87577ccd3c21cfe442510000c36116554e873b87500b43c32ea574c2c980ee7183c9a_1280.jpg',
            'https://pixabay.com/get/g3298670b8d8ed05c95c3565909d6dc73c4344508d39da197c5430365c6652d85ad6a4f3fb748d44891835032559272746c4cf570297b8e2c67164a4dc8d69c7d_1280.jpg',
            'https://pixabay.com/get/g4989f368b07f0036a009a255c970670a75a88040233dc6172f86e08169adfa64681ad1db95f6fd4a7535978d5a71a1f1c276a0e7905d3104d836b5b21dd634a3_1280.jpg',
            'https://pixabay.com/get/g4b62b418c958aca642279b11b861bffbccd7d47ccd71f52b63e68e0e988190ad556240f7e0019acc049fcb5291c3dfdba14cf4817d531680a82b11540a19d35e_1280.jpg',
            'https://pixabay.com/get/gb0bebbca65b5337dd39f949f362a88df1124858b4259abea497ea5f7e2fcf7f8bc78b65580e67d2ce32beb6614d6fdec57e43d0d3915c51e221f3a1e7506fb29_1280.jpg',
            'https://pixabay.com/get/g8e571b623b4430c13c465867b9f4f7904504517728f5f34445844e443d109cfbd957bcb7a79a6946a33b4bc05eb196f72c267301cffa70529177f55792ebf2f9_1280.jpg',
            'https://pixabay.com/get/ge76d01158825b04c69cef2cf2b4db4f68600b71820ca0f6ac85de5bac6a7a29f0b8eb523954b87752f8ab07e05bf87b12538eb035e79e2df70373b8f22bebe97_1280.jpg'
        ];

        galleryGrid.innerHTML = '';

        this.galleryImages.forEach((imageSrc, index) => {
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.dataset.index = index;
            galleryItem.innerHTML = `
                <img src="${imageSrc}" alt="ROG Flow Z13 Gallery Image ${index + 1}" loading="lazy">
                <div class="gallery-overlay">
                    <i class="fas fa-search-plus"></i>
                </div>
            `;
            galleryGrid.appendChild(galleryItem);
        });
    }

    openImageModal(index) {
        const modal = document.getElementById('image-modal');
        const modalImage = document.getElementById('modal-image');
        
        if (modal && modalImage && this.galleryImages[index]) {
            this.currentImageIndex = index;
            modalImage.src = this.galleryImages[index];
            modalImage.alt = `ROG Flow Z13 Gallery Image ${index + 1}`;
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    closeImageModal() {
        const modal = document.getElementById('image-modal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    showPreviousImage() {
        this.currentImageIndex = this.currentImageIndex > 0 ? 
            this.currentImageIndex - 1 : 
            this.galleryImages.length - 1;
        this.updateModalImage();
    }

    showNextImage() {
        this.currentImageIndex = this.currentImageIndex < this.galleryImages.length - 1 ? 
            this.currentImageIndex + 1 : 
            0;
        this.updateModalImage();
    }

    updateModalImage() {
        const modalImage = document.getElementById('modal-image');
        if (modalImage && this.galleryImages[this.currentImageIndex]) {
            modalImage.src = this.galleryImages[this.currentImageIndex];
            modalImage.alt = `ROG Flow Z13 Gallery Image ${this.currentImageIndex + 1}`;
        }
    }

    // Notification Modal Functions
    setupNotifyFormEvents() {
        const form = document.getElementById('notify-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleNotifyFormSubmit(e);
            });
        }
    }

    handleNotifyFormSubmit(e) {
        const formData = new FormData(e.target);
        const email = formData.get('email') || e.target.querySelector('input[type="email"]')?.value;
        
        if (!email) {
            this.showNotification('Please enter a valid email address', 'error');
            return;
        }

        // Simulate form submission
        this.showNotification('Thank you! You will be notified when ROG Flow Z13 becomes available.', 'success');
        this.closeNotifyModal();
        
        // Reset form
        e.target.reset();
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10001;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Remove after delay
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 4000);
    }

    // Navigation Functions
    updateNavigationState() {
        const navbar = document.getElementById('navbar');
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (navbar) {
            if (scrollTop > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        // Update active nav link based on scroll position
        this.updateActiveNavLink();
    }

    updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link[data-section]');
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        let currentSection = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.offsetHeight;
            
            if (scrollTop >= sectionTop && scrollTop < sectionTop + sectionHeight) {
                currentSection = section.id;
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            const linkSection = link.getAttribute('href')?.substring(1) || link.dataset.section;
            if (linkSection === currentSection || 
                (currentSection === 'hero' && linkSection === 'features')) {
                link.classList.add('active');
            }
        });
    }

    updateNavigationLayout() {
        // Handle responsive navigation
        const navMenu = document.getElementById('nav-menu');
        const hamburger = document.getElementById('hamburger');
        
        if (window.innerWidth <= 768) {
            // Mobile layout
            if (!hamburger.classList.contains('mobile-active')) {
                navMenu.classList.remove('active');
            }
        } else {
            // Desktop layout
            navMenu.classList.remove('active');
            hamburger.classList.remove('mobile-active');
        }
    }

    updateBackToTopVisibility() {
        const backToTop = document.getElementById('back-to-top');
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (backToTop) {
            if (scrollTop > 500) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }
    }

    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    handleScrollAnimations() {
        // Trigger animations for elements coming into view
        const animatedElements = document.querySelectorAll('[data-aos]');
        
        animatedElements.forEach(element => {
            const elementTop = element.offsetTop;
            const elementBottom = elementTop + element.offsetHeight;
            const viewportTop = window.pageYOffset;
            const viewportBottom = viewportTop + window.innerHeight;

            if (elementTop < viewportBottom && elementBottom > viewportTop) {
                element.classList.add('aos-animate');
            }
        });
    }

    initializeAnimations() {
        // Add entrance animations to key elements
        const heroElements = document.querySelectorAll('.hero-content > *');
        heroElements.forEach((element, index) => {
            element.style.animationDelay = `${index * 0.2}s`;
            element.classList.add('animate-fade-in-up');
        });

        // Stagger feature cards
        const featureCards = document.querySelectorAll('.feature-card');
        featureCards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });
    }

    loadSpecifications() {
        if (window.specificationsData) {
            const specsContent = document.getElementById('specs-content');
            if (specsContent) {
                specsContent.innerHTML = this.renderSpecifications(window.specificationsData);
            }
        }
    }

    renderSpecifications(specs) {
        return specs.categories.map(category => `
            <div class="specs-table" data-aos="fade-up">
                <div class="specs-header">${category.name}</div>
                ${category.items.map(item => `
                    <div class="specs-row">
                        <div class="specs-label">${item.label}</div>
                        <div class="specs-value">${item.value}</div>
                    </div>
                `).join('')}
            </div>
        `).join('');
    }

    loadAwards() {
        if (window.awardsData) {
            const awardsContent = document.getElementById('awards-content');
            if (awardsContent) {
                awardsContent.innerHTML = this.renderAwards(window.awardsData);
            }
        }
    }

    renderAwards(awards) {
        return `
            <div class="awards-grid">
                ${awards.awards.map(award => `
                    <div class="award-item" data-aos="fade-up">
                        <img src="${award.logo}" alt="${award.organization}" class="award-logo">
                        <h3 class="award-title">${award.title}</h3>
                        <p class="award-desc">${award.description}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    handleKeyboardEvents(e) {
        const modal = document.getElementById('image-modal');
        const notifyModal = document.getElementById('notify-modal');

        // Handle modal keyboard navigation
        if (modal && modal.classList.contains('active')) {
            switch(e.key) {
                case 'Escape':
                    this.closeImageModal();
                    break;
                case 'ArrowLeft':
                    this.showPreviousImage();
                    break;
                case 'ArrowRight':
                    this.showNextImage();
                    break;
            }
        }

        if (notifyModal && notifyModal.classList.contains('active')) {
            if (e.key === 'Escape') {
                this.closeNotifyModal();
            }
        }
    }
}

// Global functions for modal handling
function openNotifyModal() {
    const modal = document.getElementById('notify-modal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Focus on email input
        const emailInput = modal.querySelector('input[type="email"]');
        if (emailInput) {
            setTimeout(() => emailInput.focus(), 100);
        }
    }
}

function closeNotifyModal() {
    const modal = document.getElementById('notify-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Initialize the application
const rogFlowZ13 = new ROGFlowZ13();

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ROGFlowZ13;
}
