/**
 * Offline Media Manager for ROG Flow Z13 2025 Website
 * Handles local storage of images and videos for offline capability
 */

class OfflineMediaManager {
    constructor() {
        this.dbName = 'ROGFlowZ13MediaDB';
        this.dbVersion = 1;
        this.db = null;
        this.stockPhotos = [
            // Gaming laptop components
            'https://pixabay.com/get/ga84d5323fe441895d9896e9f0cd1c2acc0547c5fc607ce8f0560026e4059d634c0828ce512c79c1502b067c433d1463d3ba5b3fc1e1ea079a42722842011301a_1280.jpg',
            'https://pixabay.com/get/g4575d9fcdf228acc9ed1a02b9f6b658f51dd8a3e4c39cd9feb080406c4daf874ad68e780bf19e5178adb40f92a6b11133c9156413f5693ba5027fe56b7246a65_1280.jpg',
            'https://pixabay.com/get/g9d43387579fcbaae2e3c59e8cf3bfb20272bd82ed2d3b33175ba961cfb56719a2d65e758358dd7c5d1c896896cc10a02f2cf517fab025a159f90959546e4d571_1280.jpg',
            'https://pixabay.com/get/g60b5a72a7f036f5afe292c4d180e5623c45a9dafa9dfe93599c4f4e31bb87577ccd3c21cfe442510000c36116554e873b87500b43c32ea574c2c980ee7183c9a_1280.jpg',
            'https://pixabay.com/get/g7394371f4c41782cc5e9a7e89c0627594d33ead12c649ffba41e31d333a181919560c6a2fa7b4743439d40eb0f449e602ac36f804578008d0e1c162ba86546f1_1280.jpg',
            'https://pixabay.com/get/g5630285fe445039af0f3bffc14e1b86e7bb97fa308074eb65bf3e473bd8eaecf6da8585c8d5619773609dd4b17003a020f8a7f4a9bdf69cef319d54dcabe1cc1_1280.jpg',
            'https://pixabay.com/get/ga4d7aad8ca4d0b04b0fd7c00e74e6237ef31df2bc38f84b0e4c02392cd0a28cf7867f2f144142e8f0f927a2b79c877fbbdc7c216bd40ff9ed075868643d52c4a_1280.jpg',
            'https://pixabay.com/get/gc7091c5e405d80327fe038a162ef978787125cfea43c7ad06074e9885473764549e1fd29ff17e5fbce7c8ab027a6a18b9e7452f35c9da6b0618d59282836a72e_1280.jpg',
            // Tech product showcase
            'https://pixabay.com/get/g3298670b8d8ed05c95c3565909d6dc73c4344508d39da197c5430365c6652d85ad6a4f3fb748d44891835032559272746c4cf570297b8e2c67164a4dc8d69c7d_1280.jpg',
            'https://pixabay.com/get/g4989f368b07f0036a009a255c970670a75a88040233dc6172f86e08169adfa64681ad1db95f6fd4a7535978d5a71a1f1c276a0e7905d3104d836b5b21dd634a3_1280.jpg',
            'https://pixabay.com/get/g4b62b418c958aca642279b11b861bffbccd7d47ccd71f52b63e68e0e988190ad556240f7e0019acc049fcb5291c3dfdba14cf4817d531680a82b11540a19d35e_1280.jpg',
            'https://pixabay.com/get/gf6f895c94e53fe0ab57ad1fad873bf6efe3974fafb9b48ce12cd633e7f635ad7c569113ad87e5995ed50b8277fae5edfbe66a9a64e5a8dc72b94c367a423f5a8_1280.jpg',
            'https://pixabay.com/get/gd146cfbe40dd9451909587a51c2074374413c720477b537ebdbde438c146de6306675d627a3d4fe581b0e7e2b4ad220d9287c9e159fdb05b23a7438f20439983_1280.jpg',
            'https://pixabay.com/get/g957025dea366904f94ad700d867a988b41587c11f84a50307019cfad686bc350b3673715a1b485dadb78de1ba416bf30_1280.jpg',
            // Modern electronics design
            'https://pixabay.com/get/gb0bebbca65b5337dd39f949f362a88df1124858b4259abea497ea5f7e2fcf7f8bc78b65580e67d2ce32beb6614d6fdec57e43d0d3915c51e221f3a1e7506fb29_1280.jpg',
            'https://pixabay.com/get/g8e571b623b4430c13c465867b9f4f7904504517728f5f34445844e443d109cfbd957bcb7a79a6946a33b4bc05eb196f72c267301cffa70529177f55792ebf2f9_1280.jpg',
            'https://pixabay.com/get/ge76d01158825b04c69cef2cf2b4db4f68600b71820ca0f6ac85de5bac6a7a29f0b8eb523954b87752f8ab07e05bf87b12538eb035e79e2df70373b8f22bebe97_1280.jpg',
            'https://pixabay.com/get/g615a1c4370f205c3fbe60d0e37c6f191b01b1b49d5493ba208e62aa02c15da4fdf4a4d28db77bafe2fd8c9a8b2646ffc3c25fed1fdc97edd07274f90eac8e369_1280.jpg'
        ];
        this.cacheStatus = new Map();
        this.init();
    }

    async init() {
        try {
            await this.openDB();
            console.log('OfflineMediaManager initialized successfully');
        } catch (error) {
            console.error('Failed to initialize OfflineMediaManager:', error);
        }
    }

    openDB() {
        return new Promise((resolve, reject) => {
            if (!window.indexedDB) {
                console.warn('IndexedDB not supported, falling back to memory cache');
                resolve(null);
                return;
            }

            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onerror = () => {
                console.error('Failed to open IndexedDB:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('IndexedDB opened successfully');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create object stores
                if (!db.objectStoreNames.contains('images')) {
                    const imageStore = db.createObjectStore('images', { keyPath: 'url' });
                    imageStore.createIndex('type', 'type', { unique: false });
                    imageStore.createIndex('timestamp', 'timestamp', { unique: false });
                }

                if (!db.objectStoreNames.contains('videos')) {
                    const videoStore = db.createObjectStore('videos', { keyPath: 'url' });
                    videoStore.createIndex('type', 'type', { unique: false });
                    videoStore.createIndex('timestamp', 'timestamp', { unique: false });
                }

                console.log('IndexedDB upgrade completed');
            };
        });
    }

    async preloadStockPhotos() {
        console.log('Starting to preload stock photos...');
        
        const loadPromises = this.stockPhotos.map(async (url, index) => {
            try {
                await this.cacheImage(url, 'stock-photo');
                console.log(`Cached image ${index + 1}/${this.stockPhotos.length}`);
            } catch (error) {
                console.warn(`Failed to cache image ${url}:`, error);
            }
        });

        try {
            await Promise.all(loadPromises);
            console.log('All stock photos preloaded successfully');
        } catch (error) {
            console.error('Error preloading stock photos:', error);
        }
    }

    async cacheImage(url, type = 'image') {
        if (this.cacheStatus.has(url)) {
            return this.cacheStatus.get(url);
        }

        try {
            // Check if already in IndexedDB
            const cached = await this.getFromDB('images', url);
            if (cached) {
                this.cacheStatus.set(url, cached.blob);
                return cached.blob;
            }

            // Fetch and cache
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const blob = await response.blob();
            
            // Store in IndexedDB
            await this.storeInDB('images', {
                url: url,
                blob: blob,
                type: type,
                timestamp: Date.now(),
                size: blob.size
            });

            this.cacheStatus.set(url, blob);
            return blob;

        } catch (error) {
            console.error(`Failed to cache image ${url}:`, error);
            
            // Create a fallback SVG image
            const fallbackSvg = this.createFallbackImage(url);
            const fallbackBlob = new Blob([fallbackSvg], { type: 'image/svg+xml' });
            this.cacheStatus.set(url, fallbackBlob);
            return fallbackBlob;
        }
    }

    async cacheVideo(url, type = 'video') {
        if (this.cacheStatus.has(url)) {
            return this.cacheStatus.get(url);
        }

        try {
            // Check if already in IndexedDB
            const cached = await this.getFromDB('videos', url);
            if (cached) {
                this.cacheStatus.set(url, cached.blob);
                return cached.blob;
            }

            // Fetch and cache
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const blob = await response.blob();
            
            // Store in IndexedDB
            await this.storeInDB('videos', {
                url: url,
                blob: blob,
                type: type,
                timestamp: Date.now(),
                size: blob.size
            });

            this.cacheStatus.set(url, blob);
            return blob;

        } catch (error) {
            console.error(`Failed to cache video ${url}:`, error);
            return null;
        }
    }

    createFallbackImage(originalUrl) {
        const imageType = this.getImageType(originalUrl);
        const colors = ['#ff6600', '#ff4400', '#00d4ff'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        return `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
                <rect width="100%" height="100%" fill="#0a0a0a"/>
                <circle cx="640" cy="360" r="200" fill="${color}" opacity="0.2"/>
                <circle cx="640" cy="360" r="150" fill="${color}" opacity="0.3"/>
                <circle cx="640" cy="360" r="100" fill="${color}" opacity="0.4"/>
                <text x="640" y="380" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="${color}" font-weight="bold">ROG Flow Z13</text>
                <text x="640" y="410" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#cccccc">${imageType}</text>
            </svg>
        `;
    }

    getImageType(url) {
        if (url.includes('gaming') || url.includes('laptop')) return 'Gaming Laptop';
        if (url.includes('tech') || url.includes('product')) return 'Tech Product';
        if (url.includes('electronics') || url.includes('design')) return 'Electronics Design';
        return 'Product Image';
    }

    async getFromDB(storeName, key) {
        if (!this.db) return null;

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(key);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async storeInDB(storeName, data) {
        if (!this.db) return;

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getCachedImage(url) {
        if (this.cacheStatus.has(url)) {
            const blob = this.cacheStatus.get(url);
            return URL.createObjectURL(blob);
        }

        try {
            const cached = await this.getFromDB('images', url);
            if (cached) {
                this.cacheStatus.set(url, cached.blob);
                return URL.createObjectURL(cached.blob);
            }
        } catch (error) {
            console.error('Error retrieving cached image:', error);
        }

        return url; // Fallback to original URL
    }

    async getCachedVideo(url) {
        if (this.cacheStatus.has(url)) {
            const blob = this.cacheStatus.get(url);
            return URL.createObjectURL(blob);
        }

        try {
            const cached = await this.getFromDB('videos', url);
            if (cached) {
                this.cacheStatus.set(url, cached.blob);
                return URL.createObjectURL(cached.blob);
            }
        } catch (error) {
            console.error('Error retrieving cached video:', error);
        }

        return url; // Fallback to original URL
    }

    async clearCache() {
        if (!this.db) return;

        try {
            const stores = ['images', 'videos'];
            for (const storeName of stores) {
                await this.clearStore(storeName);
            }
            this.cacheStatus.clear();
            console.log('Cache cleared successfully');
        } catch (error) {
            console.error('Error clearing cache:', error);
        }
    }

    async clearStore(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.clear();

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async getCacheStats() {
        if (!this.db) return { images: 0, videos: 0, totalSize: 0 };

        try {
            const imageStats = await this.getStoreStats('images');
            const videoStats = await this.getStoreStats('videos');

            return {
                images: imageStats.count,
                videos: videoStats.count,
                totalSize: imageStats.size + videoStats.size,
                imageSize: imageStats.size,
                videoSize: videoStats.size
            };
        } catch (error) {
            console.error('Error getting cache stats:', error);
            return { images: 0, videos: 0, totalSize: 0 };
        }
    }

    async getStoreStats(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const countRequest = store.count();
            const getAllRequest = store.getAll();

            let count = 0;
            let size = 0;

            countRequest.onsuccess = () => {
                count = countRequest.result;
            };

            getAllRequest.onsuccess = () => {
                const items = getAllRequest.result;
                size = items.reduce((total, item) => total + (item.size || 0), 0);
                resolve({ count, size });
            };

            countRequest.onerror = getAllRequest.onerror = () => {
                reject(countRequest.error || getAllRequest.error);
            };
        });
    }

    // Service Worker Registration for advanced caching
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered successfully:', registration.scope);
                return registration;
            } catch (error) {
                console.error('Service Worker registration failed:', error);
                return null;
            }
        } else {
            console.log('Service Worker not supported');
            return null;
        }
    }

    // Generate dynamic hero video background
    generateHeroVideoBackground() {
        const canvas = document.createElement('canvas');
        canvas.width = 1920;
        canvas.height = 1080;
        const ctx = canvas.getContext('2d');

        // Create animated background
        let frame = 0;
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Background gradient
            const gradient = ctx.createRadialGradient(960, 540, 0, 960, 540, 800);
            gradient.addColorStop(0, 'rgba(255, 102, 0, 0.3)');
            gradient.addColorStop(0.5, 'rgba(26, 26, 26, 0.8)');
            gradient.addColorStop(1, 'rgba(10, 10, 10, 1)');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Animated particles
            for (let i = 0; i < 50; i++) {
                const x = (Math.sin(frame * 0.01 + i) * 300) + 960;
                const y = (Math.cos(frame * 0.008 + i * 0.5) * 200) + 540;
                const size = Math.sin(frame * 0.02 + i) * 3 + 5;
                
                ctx.fillStyle = `rgba(255, 102, 0, ${Math.sin(frame * 0.01 + i) * 0.3 + 0.7})`;
                ctx.beginPath();
                ctx.arc(x, y, size, 0, Math.PI * 2);
                ctx.fill();
            }

            frame++;
            requestAnimationFrame(animate);
        };

        animate();
        return canvas;
    }

    // Preload critical path images
    async preloadCriticalImages() {
        const criticalImages = [
            // Hero section images
            this.stockPhotos[0],
            this.stockPhotos[1],
            this.stockPhotos[2]
        ];

        const loadPromises = criticalImages.map(url => this.cacheImage(url, 'critical'));
        
        try {
            await Promise.all(loadPromises);
            console.log('Critical images preloaded');
        } catch (error) {
            console.error('Error preloading critical images:', error);
        }
    }

    // Image optimization utilities
    async optimizeImage(blob, maxWidth = 1280, quality = 0.85) {
        return new Promise((resolve) => {
            const img = new Image();
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            img.onload = () => {
                const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
                canvas.width = img.width * ratio;
                canvas.height = img.height * ratio;

                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                canvas.toBlob((optimizedBlob) => {
                    resolve(optimizedBlob);
                }, 'image/jpeg', quality);
            };

            img.src = URL.createObjectURL(blob);
        });
    }
}

// Export for global use
window.OfflineMediaManager = OfflineMediaManager;

// Initialize if DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.offlineMediaManager = new OfflineMediaManager();
    });
} else {
    window.offlineMediaManager = new OfflineMediaManager();
}
