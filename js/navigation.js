/**
 * Navigation Controller for ROG Flow Z13 2025 Website
 * Handles navigation behavior, smooth scrolling, and mobile menu
 */

class NavigationController {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.navMenu = document.getElementById('nav-menu');
        this.hamburger = document.getElementById('hamburger');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.sections = document.querySelectorAll('section[id]');
        
        this.isScrolling = false;
        this.scrollTimeout = null;
        this.activeSection = 'hero';
        this.lastScrollTop = 0;
        this.navbarHeight = 70;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupSmoothScrolling();
        this.updateNavigationState();
        this.handleInitialHash();
    }

    bindEvents() {
        // Hamburger menu toggle
        if (this.hamburger) {
            this.hamburger.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }

        // Navigation links
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                this.handleNavLinkClick(e);
            });
        });

        // Scroll events
        window.addEventListener('scroll', this.throttle(this.handleScroll.bind(this), 10));
        
        // Resize events
        window.addEventListener('resize', this.throttle(this.handleResize.bind(this), 250));

        // Hash change events
        window.addEventListener('hashchange', () => {
            this.handleHashChange();
        });

        // Click outside mobile menu
        document.addEventListener('click', (e) => {
            this.handleOutsideClick(e);
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardNavigation(e);
        });
    }

    handleNavLinkClick(e) {
        e.preventDefault();
        
        const link = e.currentTarget;
        const targetId = link.getAttribute('href')?.substring(1) || link.dataset.section;
        const targetSection = document.getElementById(targetId);

        if (targetSection) {
            this.scrollToSection(targetSection, targetId);
            this.setActiveLink(link);
            
            // Close mobile menu if open
            this.closeMobileMenu();
            
            // Update URL hash without triggering hashchange
            history.pushState(null, null, `#${targetId}`);
        }
    }

    scrollToSection(section, sectionId) {
        const offsetTop = section.offsetTop - this.navbarHeight;
        const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Special handling for hero section
        const targetScrollTop = sectionId === 'hero' ? 0 : offsetTop;
        
        // Smooth scroll animation
        this.animateScroll(currentScrollTop, targetScrollTop, 800);
        
        // Update active section immediately
        this.activeSection = sectionId;
    }

    animateScroll(start, end, duration) {
        const startTime = performance.now();
        const distance = end - start;

        const animateScrollStep = (currentTime) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            
            // Easing function - easeInOutCubic
            const easeProgress = progress < 0.5 
                ? 4 * progress * progress * progress 
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;
            
            const currentPosition = start + (distance * easeProgress);
            window.scrollTo(0, currentPosition);
            
            if (progress < 1) {
                requestAnimationFrame(animateScrollStep);
            }
        };

        requestAnimationFrame(animateScrollStep);
    }

    handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Update navbar state
        this.updateNavbarScrollState(scrollTop);
        
        // Update active section
        this.updateActiveSection(scrollTop);
        
        // Handle navbar show/hide on mobile
        this.handleNavbarVisibility(scrollTop);
        
        this.lastScrollTop = scrollTop;
    }

    updateNavbarScrollState(scrollTop) {
        if (!this.navbar) return;

        if (scrollTop > 50) {
            this.navbar.classList.add('scrolled');
        } else {
            this.navbar.classList.remove('scrolled');
        }
    }

    updateActiveSection(scrollTop) {
        let currentSection = this.activeSection;
        
        // Find the current section based on scroll position
        this.sections.forEach(section => {
            const sectionTop = section.offsetTop - this.navbarHeight - 50;
            const sectionBottom = sectionTop + section.offsetHeight;
            
            if (scrollTop >= sectionTop && scrollTop < sectionBottom) {
                currentSection = section.id;
            }
        });

        // Special case for hero section at top
        if (scrollTop <= 100) {
            currentSection = 'hero';
        }

        // Only update if section changed
        if (currentSection !== this.activeSection) {
            this.activeSection = currentSection;
            this.updateActiveNavLinks();
            
            // Update URL hash without scrolling
            if (history.replaceState) {
                const newHash = currentSection === 'hero' ? '' : `#${currentSection}`;
                const newUrl = window.location.pathname + window.location.search + newHash;
                history.replaceState(null, null, newUrl);
            }
        }
    }

    updateActiveNavLinks() {
        this.navLinks.forEach(link => {
            link.classList.remove('active');
            
            const linkTarget = link.getAttribute('href')?.substring(1) || link.dataset.section;
            
            // Handle hero/features mapping
            if ((this.activeSection === 'hero' && linkTarget === 'features') ||
                (this.activeSection === linkTarget)) {
                link.classList.add('active');
            }
        });
    }

    setActiveLink(activeLink) {
        this.navLinks.forEach(link => link.classList.remove('active'));
        activeLink.classList.add('active');
    }

    handleNavbarVisibility(scrollTop) {
        if (window.innerWidth <= 768) {
            const scrollDelta = scrollTop - this.lastScrollTop;
            
            if (scrollDelta > 5 && scrollTop > 100) {
                // Scrolling down - hide navbar
                this.navbar.style.transform = 'translateY(-100%)';
            } else if (scrollDelta < -5) {
                // Scrolling up - show navbar
                this.navbar.style.transform = 'translateY(0)';
            }
        } else {
            // Always show on desktop
            this.navbar.style.transform = 'translateY(0)';
        }
    }

    toggleMobileMenu() {
        if (!this.navMenu || !this.hamburger) return;

        const isOpen = this.navMenu.classList.contains('active');
        
        if (isOpen) {
            this.closeMobileMenu();
        } else {
            this.openMobileMenu();
        }
    }

    openMobileMenu() {
        if (!this.navMenu || !this.hamburger) return;

        this.navMenu.classList.add('active');
        this.hamburger.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Animate hamburger lines
        this.animateHamburger(true);
        
        // Stagger animate menu items
        this.animateMenuItems(true);
    }

    closeMobileMenu() {
        if (!this.navMenu || !this.hamburger) return;

        this.navMenu.classList.remove('active');
        this.hamburger.classList.remove('active');
        document.body.style.overflow = '';
        
        // Animate hamburger lines
        this.animateHamburger(false);
    }

    animateHamburger(isOpen) {
        const spans = this.hamburger.querySelectorAll('span');
        
        if (isOpen) {
            // Transform to X
            spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
        } else {
            // Transform back to hamburger
            spans[0].style.transform = 'rotate(0deg) translate(0, 0)';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'rotate(0deg) translate(0, 0)';
        }
    }

    animateMenuItems(show) {
        const menuItems = this.navMenu.querySelectorAll('.nav-link');
        
        menuItems.forEach((item, index) => {
            const delay = show ? index * 100 : 0;
            
            setTimeout(() => {
                if (show) {
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(-20px)';
                }
            }, delay);
        });
    }

    handleOutsideClick(e) {
        if (this.navMenu && this.navMenu.classList.contains('active')) {
            if (!this.navbar.contains(e.target)) {
                this.closeMobileMenu();
            }
        }
    }

    handleKeyboardNavigation(e) {
        // Close mobile menu with Escape key
        if (e.key === 'Escape' && this.navMenu?.classList.contains('active')) {
            this.closeMobileMenu();
        }
        
        // Navigate sections with arrow keys (when menu is not open)
        if (!this.navMenu?.classList.contains('active')) {
            if (e.key === 'ArrowDown' && e.ctrlKey) {
                e.preventDefault();
                this.navigateToNextSection();
            } else if (e.key === 'ArrowUp' && e.ctrlKey) {
                e.preventDefault();
                this.navigateToPreviousSection();
            }
        }
    }

    navigateToNextSection() {
        const sectionIds = Array.from(this.sections).map(section => section.id);
        const currentIndex = sectionIds.indexOf(this.activeSection);
        
        if (currentIndex < sectionIds.length - 1) {
            const nextSection = document.getElementById(sectionIds[currentIndex + 1]);
            if (nextSection) {
                this.scrollToSection(nextSection, sectionIds[currentIndex + 1]);
            }
        }
    }

    navigateToPreviousSection() {
        const sectionIds = Array.from(this.sections).map(section => section.id);
        const currentIndex = sectionIds.indexOf(this.activeSection);
        
        if (currentIndex > 0) {
            const prevSection = document.getElementById(sectionIds[currentIndex - 1]);
            if (prevSection) {
                this.scrollToSection(prevSection, sectionIds[currentIndex - 1]);
            }
        }
    }

    setupSmoothScrolling() {
        // Add initial styles to menu items for animation
        const menuItems = this.navMenu?.querySelectorAll('.nav-link');
        
        menuItems?.forEach(item => {
            item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            item.style.opacity = '0';
            item.style.transform = 'translateY(-20px)';
        });

        // Show items on desktop
        if (window.innerWidth > 768) {
            menuItems?.forEach(item => {
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            });
        }
    }

    updateNavigationState() {
        // Update based on current scroll position
        this.handleScroll();
    }

    handleInitialHash() {
        const hash = window.location.hash.substring(1);
        if (hash) {
            const targetSection = document.getElementById(hash);
            if (targetSection) {
                // Delay to ensure page is loaded
                setTimeout(() => {
                    this.scrollToSection(targetSection, hash);
                }, 100);
            }
        }
    }

    handleHashChange() {
        const hash = window.location.hash.substring(1);
        if (hash) {
            const targetSection = document.getElementById(hash);
            if (targetSection) {
                this.scrollToSection(targetSection, hash);
            }
        }
    }

    handleResize() {
        // Close mobile menu on resize to desktop
        if (window.innerWidth > 768) {
            this.closeMobileMenu();
            
            // Show menu items on desktop
            const menuItems = this.navMenu?.querySelectorAll('.nav-link');
            menuItems?.forEach(item => {
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            });
        }
        
        // Reset navbar transform
        if (this.navbar) {
            this.navbar.style.transform = 'translateY(0)';
        }
        
        // Update navbar height
        this.navbarHeight = this.navbar?.offsetHeight || 70;
    }

    // Add progress indicator
    addProgressIndicator() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: ${this.navbarHeight}px;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(90deg, #ff6600, #ff4400);
            transition: width 0.1s ease;
            z-index: 1001;
        `;
        
        document.body.appendChild(progressBar);
        
        // Update progress on scroll
        window.addEventListener('scroll', () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (scrollTop / documentHeight) * 100;
            
            progressBar.style.width = `${Math.min(progress, 100)}%`;
        });
    }

    // Throttle utility function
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

    // Get current section for external use
    getCurrentSection() {
        return this.activeSection;
    }

    // Manually set active section
    setActiveSection(sectionId) {
        if (document.getElementById(sectionId)) {
            this.activeSection = sectionId;
            this.updateActiveNavLinks();
        }
    }

    // Navigation breadcrumbs (optional feature)
    createBreadcrumbs() {
        const breadcrumbs = document.createElement('div');
        breadcrumbs.className = 'nav-breadcrumbs';
        breadcrumbs.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: rgba(26, 26, 26, 0.9);
            border: 1px solid #333;
            border-radius: 25px;
            padding: 10px 20px;
            color: #fff;
            font-size: 14px;
            z-index: 1000;
            backdrop-filter: blur(10px);
        `;
        
        document.body.appendChild(breadcrumbs);
        
        // Update breadcrumbs based on current section
        const updateBreadcrumbs = () => {
            const sectionTitles = {
                'hero': 'Home',
                'performance': 'Performance',
                'design': 'Design',
                'portability': 'Portability',
                'thermal': 'Thermal',
                'display': 'Display',
                'specs': 'Tech Specs',
                'awards': 'Awards',
                'gallery': 'Gallery',
                'where-to-buy': 'Where to buy',
                'support': 'Support'
            };
            
            breadcrumbs.textContent = `ROG Flow Z13 › ${sectionTitles[this.activeSection] || this.activeSection}`;
        };
        
        // Update initially and on section change
        updateBreadcrumbs();
        
        // Listen for section changes
        const originalUpdateActiveSection = this.updateActiveSection.bind(this);
        this.updateActiveSection = function(scrollTop) {
            originalUpdateActiveSection(scrollTop);
            updateBreadcrumbs();
        };
    }

    // Destroy method for cleanup
    destroy() {
        // Remove event listeners
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('resize', this.handleResize);
        window.removeEventListener('hashchange', this.handleHashChange);
        document.removeEventListener('click', this.handleOutsideClick);
        document.removeEventListener('keydown', this.handleKeyboardNavigation);
        
        // Remove mobile menu state
        this.closeMobileMenu();
        
        // Remove any added elements
        const progressBar = document.querySelector('.scroll-progress');
        const breadcrumbs = document.querySelector('.nav-breadcrumbs');
        
        if (progressBar) progressBar.remove();
        if (breadcrumbs) breadcrumbs.remove();
    }
}

// Initialize navigation controller when DOM is ready
let navigationController;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        navigationController = new NavigationController();
        
        // Optional: Add progress indicator and breadcrumbs
        // navigationController.addProgressIndicator();
        // navigationController.createBreadcrumbs();
    });
} else {
    navigationController = new NavigationController();
}

// Export for global use
window.NavigationController = NavigationController;
