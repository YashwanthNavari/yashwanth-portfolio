/**
 * lanyard-3d.js
 * Lazy-loaded Three.js 3D Interactive Lanyard ID Card with spring physics,
 * drag & throw interaction, click-to-flip 180 deg, and ResizeObserver.
 */
(function () {
    'use strict';

    async function mountLanyard(options) {
        const cfg = Object.assign({
            container: '#about-lanyard',
            frontImage: 'images/lanyard/card-front.png',
            backImage: 'images/lanyard/card-back.png',
            strapImage: 'images/lanyard/band.png',
            gravity: 1,
            damping: 0.5,
            breeze: 0.3,
            size: 0.65
        }, options || {});

        const container = typeof cfg.container === 'string'
            ? document.querySelector(cfg.container)
            : cfg.container;
        if (!container) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let THREE;
        try {
            THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
        } catch (err) {
            console.warn('Three.js failed to load, showing static ID card fallback:', err);
            renderFallback(container, cfg);
            return;
        }

        const scene = new THREE.Scene();
        const width = container.clientWidth || 360;
        const height = container.clientHeight || 480;

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
        camera.position.set(0, 0.15, 7.2);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        // Clear fallback/loader while keeping .lanyard-hint
        const hint = container.querySelector('.lanyard-hint');
        container.innerHTML = '';
        container.appendChild(renderer.domElement);
        if (hint) container.appendChild(hint);

        // Studio Lighting
        scene.add(new THREE.AmbientLight(0xffffff, 1.45));
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(3, 5, 6);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
        rimLight.position.set(-4, 2, -3);
        scene.add(rimLight);

        // Load Textures
        const loader = new THREE.TextureLoader();
        const loadTex = (url) => new Promise((resolve) => {
            loader.load(url, (tex) => {
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.anisotropy = 4;
                resolve(tex);
            }, undefined, () => resolve(null));
        });

        const [frontTex, backTex, strapTex] = await Promise.all([
            loadTex(cfg.frontImage),
            loadTex(cfg.backImage),
            loadTex(cfg.strapImage)
        ]);

        if (strapTex) {
            strapTex.wrapS = THREE.RepeatWrapping;
            strapTex.wrapT = THREE.RepeatWrapping;
            strapTex.repeat.set(1, 2.2);
        }

        // Card Group (pivots from top clip)
        const cardScale = cfg.size / 0.65;
        const cardW = 2.05 * cardScale;
        const cardH = 2.87 * cardScale;
        const cardD = 0.045;

        const cardAssembly = new THREE.Group();
        scene.add(cardAssembly);

        // Rounded card body
        const shape = new THREE.Shape();
        const r = 0.14;
        const hw = cardW / 2;
        const hh = cardH / 2;
        shape.moveTo(-hw + r, -hh);
        shape.lineTo(hw - r, -hh);
        shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
        shape.lineTo(hw, hh - r);
        shape.quadraticCurveTo(hw, hh, hw - r, hh);
        shape.lineTo(-hw + r, hh);
        shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
        shape.lineTo(-hw, -hh + r);
        shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

        const bodyGeo = new THREE.ExtrudeGeometry(shape, {
            depth: cardD,
            bevelEnabled: true,
            bevelThickness: 0.012,
            bevelSize: 0.012,
            bevelSegments: 3
        });
        bodyGeo.center();

        const bodyMat = new THREE.MeshPhysicalMaterial({
            color: 0xf1f5f9,
            roughness: 0.25,
            metalness: 0.05,
            clearcoat: 0.85,
            clearcoatRoughness: 0.12
        });
        const cardBody = new THREE.Mesh(bodyGeo, bodyMat);
        cardBody.position.y = -cardH / 2 - 0.18;
        cardAssembly.add(cardBody);

        // Front & Back Artwork Planes
        const faceGeo = new THREE.PlaneGeometry(cardW * 0.985, cardH * 0.985);
        const frontMat = new THREE.MeshPhysicalMaterial({
            map: frontTex,
            color: 0xffffff,
            roughness: 0.22,
            clearcoat: 0.9,
            clearcoatRoughness: 0.1
        });
        const frontMesh = new THREE.Mesh(faceGeo, frontMat);
        frontMesh.position.set(0, cardBody.position.y, cardD / 2 + 0.014);
        cardAssembly.add(frontMesh);

        const backMat = new THREE.MeshPhysicalMaterial({
            map: backTex,
            color: 0xffffff,
            roughness: 0.22,
            clearcoat: 0.9,
            clearcoatRoughness: 0.1
        });
        const backMesh = new THREE.Mesh(faceGeo, backMat);
        backMesh.position.set(0, cardBody.position.y, -(cardD / 2 + 0.014));
        backMesh.rotation.y = Math.PI;
        cardAssembly.add(backMesh);

        // Silver Metallic Clip & Ring
        const metalMat = new THREE.MeshStandardMaterial({
            color: 0xdbe2ea,
            metalness: 0.88,
            roughness: 0.22
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 12, 28), metalMat);
        ring.position.set(0, -0.14, 0);
        cardAssembly.add(ring);

        const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.09), metalMat);
        clasp.position.set(0, 0.02, 0);
        cardAssembly.add(clasp);

        // Woven Lanyard Strap (from top anchor y=2.65 down to clasp)
        const anchor = new THREE.Vector3(0, 2.75, 0);
        const strapMat = new THREE.MeshStandardMaterial({
            map: strapTex,
            color: strapTex ? 0xffffff : 0x0b1220,
            roughness: 0.72,
            metalness: 0.05,
            side: THREE.DoubleSide
        });

        let strapMesh = null;
        function updateStrap(pivotPos) {
            const mid = new THREE.Vector3().lerpVectors(anchor, pivotPos, 0.5);
            mid.z += 0.06;
            const curve = new THREE.CatmullRomCurve3([anchor, mid, pivotPos]);
            const geo = new THREE.TubeGeometry(curve, 16, 0.115, 6, false);
            geo.scale(1, 1, 0.22);
            if (strapMesh) {
                strapMesh.geometry.dispose();
                strapMesh.geometry = geo;
            } else {
                strapMesh = new THREE.Mesh(geo, strapMat);
                scene.add(strapMesh);
            }
        }

        // Spring Pendulum Physics State
        let posX = 0;
        let posY = 1.05;
        let velX = 0.018;
        let velY = 0;
        let rotZ = 0;
        let flipAngle = 0;
        let targetFlipAngle = 0;

        let isDragging = false;
        let dragStartX = 0;
        let dragStartY = 0;
        let pointerMovedDist = 0;
        let dragTargetX = 0;
        let dragTargetY = 1.05;

        const flipBtn = container.querySelector('.lanyard-flip-btn');
        if (flipBtn) {
            flipBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                targetFlipAngle += Math.PI;
            });
        }

        function clientToWorld(clientX, clientY) {
            const rect = container.getBoundingClientRect();
            const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
            const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
            return {
                x: nx * 2.2,
                y: ny * 2.2 + 0.15
            };
        }

        container.addEventListener('pointerdown', (e) => {
            if (e.target.closest('.lanyard-flip-btn')) return;
            isDragging = true;
            container.classList.add('is-dragging');
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            pointerMovedDist = 0;
            const w = clientToWorld(e.clientX, e.clientY);
            dragTargetX = THREE.MathUtils.clamp(w.x, -1.6, 1.6);
            dragTargetY = THREE.MathUtils.clamp(w.y + 1.25, 0.25, 1.75);
        });

        window.addEventListener('pointermove', (e) => {
            if (!isDragging) return;
            pointerMovedDist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
            const w = clientToWorld(e.clientX, e.clientY);
            dragTargetX = THREE.MathUtils.clamp(w.x, -1.75, 1.75);
            dragTargetY = THREE.MathUtils.clamp(w.y + 1.25, 0.2, 1.8);
        }, { passive: true });

        window.addEventListener('pointerup', () => {
            if (!isDragging) return;
            isDragging = false;
            container.classList.remove('is-dragging');
            if (pointerMovedDist < 8) {
                targetFlipAngle += Math.PI;
            }
        });

        function handleResize() {
            const w = Math.max(1, container.clientWidth);
            const h = Math.max(1, container.clientHeight);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        }

        if ('ResizeObserver' in window) {
            new ResizeObserver(handleResize).observe(container);
        } else {
            window.addEventListener('resize', handleResize);
        }

        let inView = true;
        let rafId = null;
        const startTime = performance.now() * 0.001;

        function animate(nowMs) {
            const t = nowMs * 0.001 - startTime;
            const restX = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.06 * cfg.breeze;
            const restY = 1.05;

            if (isDragging) {
                const prevX = posX;
                const prevY = posY;
                posX += (dragTargetX - posX) * 0.28;
                posY += (dragTargetY - posY) * 0.28;
                velX = (posX - prevX) * 0.85;
                velY = (posY - prevY) * 0.85;
            } else {
                const k = 0.055 * cfg.gravity;
                const damp = 0.90 + (1 - cfg.damping) * 0.04;
                velX = (velX + (restX - posX) * k) * damp;
                velY = (velY + (restY - posY) * k) * damp;
                posX += velX;
                posY += velY;
            }

            const targetRotZ = THREE.MathUtils.clamp(-velX * 1.65 - posX * 0.14, -0.45, 0.45);
            rotZ += (targetRotZ - rotZ) * 0.18;
            flipAngle += (targetFlipAngle - flipAngle) * 0.14;

            cardAssembly.position.set(posX, posY, 0);
            cardAssembly.rotation.set(
                reducedMotion ? 0 : Math.sin(t * 0.9) * 0.04 * cfg.breeze,
                flipAngle + (reducedMotion ? 0 : Math.cos(t * 0.7) * 0.06 * cfg.breeze),
                rotZ
            );

            updateStrap(new THREE.Vector3(posX, posY + 0.08, 0));
            renderer.render(scene, camera);

            if (!reducedMotion && inView && !document.hidden) {
                rafId = requestAnimationFrame(animate);
            } else {
                rafId = null;
            }
        }

        function start() {
            if (reducedMotion) {
                animate(performance.now());
                return;
            }
            if (rafId === null && inView && !document.hidden) {
                rafId = requestAnimationFrame(animate);
            }
        }

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                inView = entries[0] ? entries[0].isIntersecting : true;
                if (inView) start();
                else if (rafId !== null) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            }, { threshold: 0.05 });
            io.observe(container);
        }

        start();
    }

    function renderFallback(container, cfg) {
        container.innerHTML = `
            <div class="w-full h-full flex items-center justify-center p-6">
                <img src="${cfg.frontImage}" alt="Navari Yashwanth Reddy ID Card" class="max-h-full rounded-2xl shadow-xl object-contain" />
            </div>
        `;
    }

    function initLazyLanyard(options) {
        const container = document.querySelector((options && options.container) || '#about-lanyard');
        if (!container) return;

        let mounted = false;
        const trigger = () => {
            if (mounted) return;
            mounted = true;
            mountLanyard(options);
        };

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                if (entries[0] && entries[0].isIntersecting) {
                    io.disconnect();
                    trigger();
                }
            }, { rootMargin: '200px' });
            io.observe(container);
        } else {
            trigger();
        }
    }

    window.initAboutLanyard = initLazyLanyard;
})();
