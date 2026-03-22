/**
 * KEVIN CP - 3D Background Module
 * Particle starfield with mouse interaction
 */

class Background3D {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            console.warn('Background3D: Canvas not found');
            return;
        }

        this.options = {
            particleCount: options.particleCount || 1500,
            particleSize: options.particleSize || 0.15,
            particleColor: options.particleColor || 0xffffff,
            rotationSpeed: options.rotationSpeed || 0.0005,
            mouseInfluence: options.mouseInfluence !== false,
            ...options
        };

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.mouse = { x: 0, y: 0 };
        
        this.init();
    }

    init() {
        // Check WebGL support
        if (!this.checkWebGL()) {
            console.warn('Background3D: WebGL not supported, using fallback');
            this.canvas.style.background = 'radial-gradient(ellipse at center, #1a1a2e 0%, #050505 100%)';
            return;
        }

        // Setup Three.js
        this.setupScene();
        this.createParticles();
        this.setupCamera();
        this.setupRenderer();
        this.bindEvents();
        this.animate();

        console.log('Background3D: Initialized');
    }
    checkWebGL() {
        try {
            const canvas = document.createElement('canvas');
            return !!(window.WebGLRenderingContext && 
                (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
        } catch (e) {
            return false;
        }
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x050505, 0.002);
    }

    createParticles() {
        const geometry = new THREE.BufferGeometry();
        const { particleCount } = this.options;
        
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const colorObj = new THREE.Color(this.options.particleColor);

        for (let i = 0; i < particleCount; i++) {
            // Random position in sphere
            const radius = 50 + Math.random() * 100;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);

            // Slight color variation
            colors[i * 3] = colorObj.r + (Math.random() - 0.5) * 0.2;
            colors[i * 3 + 1] = colorObj.g + (Math.random() - 0.5) * 0.2;
            colors[i * 3 + 2] = colorObj.b + (Math.random() - 0.5) * 0.2;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: this.options.particleSize,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            2000
        );
        this.camera.position.z = 100;
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true,
            powerPreference: 'low-power'
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }

    bindEvents() {
        // Mouse movement
        if (this.options.mouseInfluence) {
            document.addEventListener('mousemove', (e) => {
                this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
                this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            });
        }

        // Resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Visibility (pause when tab inactive)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // Could pause animation here for performance
            }
        });
    }
    animate() {
        requestAnimationFrame(() => this.animate());

        // Rotate particles
        if (this.particles) {
            this.particles.rotation.y += this.options.rotationSpeed;
            this.particles.rotation.x += this.options.rotationSpeed * 0.5;

            // Mouse influence
            if (this.options.mouseInfluence) {
                this.particles.rotation.y += this.mouse.x * 0.0002;
                this.particles.rotation.x += this.mouse.y * 0.0002;
            }
        }

        // Subtle camera movement
        if (this.camera) {
            this.camera.position.x += (this.mouse.x * 10 - this.camera.position.x) * 0.01;
            this.camera.position.y += (-this.mouse.y * 10 - this.camera.position.y) * 0.01;
            this.camera.lookAt(this.scene.position);
        }

        this.renderer.render(this.scene, this.camera);
    }

    // Public methods
    setParticleColor(color) {
        if (this.particles?.material) {
            this.particles.material.color.set(color);
        }
    }

    setRotationSpeed(speed) {
        this.options.rotationSpeed = speed;
    }

    destroy() {
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer = null;
        }
        if (this.particles?.geometry) {
            this.particles.geometry.dispose();
        }
        if (this.particles?.material) {
            this.particles.material.dispose();
        }
    }
}
// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Background3D;
}