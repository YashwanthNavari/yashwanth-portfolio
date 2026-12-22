import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Lanyard — Browser-native ES module implementation of the React Bits Lanyard
 * using React.createElement, React hooks, and Three.js.
 */
export default function Lanyard({
    frontImage = 'images/lanyard/card-front.webp',
    backImage = 'images/lanyard/card-back.webp',
    strapImage = 'images/lanyard/band.png',
    orientation = 'portrait',
    finish = 'glossy',
    metal = 'silver',
    interactive = true,
    intro = true,
    gravity = 1,
    damping = 0.58,
    elasticity = 0.48,
    breeze = 0.22,
    size = 0.68,
    anchor = 'center'
}) {
    const mountRef = useRef(null);
    const [webglFailed, setWebglFailed] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const flipTriggerRef = useRef(null);

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return undefined;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance'
            });
        } catch (err) {
            console.warn('WebGL unavailable for Lanyard, using fallback:', err);
            setWebglFailed(true);
            return undefined;
        }

        const scene = new THREE.Scene();
        const width = Math.max(1, container.clientWidth);
        const height = Math.max(1, container.clientHeight);

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
        camera.position.set(0, 0.15, 7.2);

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        container.appendChild(renderer.domElement);

        // Studio lighting matching glossy/metallic finish
        scene.add(new THREE.AmbientLight(0xffffff, 1.45));
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(3, 5, 6);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.8);
        rimLight.position.set(-4, 2, -3);
        scene.add(rimLight);

        const loader = new THREE.TextureLoader();
        const loadTex = (url) => new Promise((resolve) => {
            if (!url) {
                resolve(null);
                return;
            }
            loader.load(
                url,
                (tex) => {
                    tex.colorSpace = THREE.SRGBColorSpace;
                    tex.anisotropy = 4;
                    resolve(tex);
                },
                undefined,
                () => resolve(null)
            );
        });

        let disposed = false;
        let rafId = null;
        let resizeObserver = null;
        let intersectionObserver = null;
        let strapMesh = null;

        const isPortrait = orientation !== 'landscape';
        const cardScale = size / 0.65;
        const aspectRatio = 1185 / 843;
        const cardW = (isPortrait ? 2.05 : 2.05 * aspectRatio) * cardScale;
        const cardH = (isPortrait ? 2.05 * aspectRatio : 2.05) * cardScale;
        const cardD = 0.04;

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

        const isGlossy = finish === 'glossy';
        const bodyMat = new THREE.MeshPhysicalMaterial({
            color: 0xf1f5f9,
            roughness: isGlossy ? 0.22 : 0.6,
            metalness: 0.05,
            clearcoat: isGlossy ? 0.9 : 0.15,
            clearcoatRoughness: isGlossy ? 0.1 : 0.45
        });
        const cardBody = new THREE.Mesh(bodyGeo, bodyMat);
        cardBody.position.y = -cardH / 2 - 0.08;
        cardAssembly.add(cardBody);

        const faceGeo = new THREE.PlaneGeometry(cardW, cardH);
        const frontMat = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transparent: true,
            alphaTest: 0.4,
            roughness: isGlossy ? 0.18 : 0.55,
            clearcoat: isGlossy ? 0.92 : 0.1,
            clearcoatRoughness: isGlossy ? 0.08 : 0.4
        });
        const frontMesh = new THREE.Mesh(faceGeo, frontMat);
        frontMesh.position.set(0, cardBody.position.y, cardD / 2 + 0.014);
        cardAssembly.add(frontMesh);

        const backMat = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transparent: true,
            alphaTest: 0.4,
            roughness: isGlossy ? 0.18 : 0.55,
            clearcoat: isGlossy ? 0.92 : 0.1,
            clearcoatRoughness: isGlossy ? 0.08 : 0.4
        });
        const backMesh = new THREE.Mesh(faceGeo, backMat);
        backMesh.position.set(0, cardBody.position.y, -(cardD / 2 + 0.014));
        backMesh.rotation.y = Math.PI;
        cardAssembly.add(backMesh);

        // Silver metallic hardware aligned through the card's upper slot
        const metalColor = metal === 'gold' ? 0xfbbf24 : metal === 'dark' ? 0x334155 : 0xdbe2ea;
        const metalMat = new THREE.MeshStandardMaterial({
            color: metalColor,
            metalness: 0.9,
            roughness: 0.2
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 16, 36), metalMat);
        ring.position.set(0, -0.15, 0);
        cardAssembly.add(ring);

        const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.095), metalMat);
        clasp.position.set(0, -0.01, 0);
        cardAssembly.add(clasp);

        // Anchor & fabric strap
        const anchorX = anchor === 'left' ? -0.9 : anchor === 'right' ? 0.9 : 0;
        const anchorPos = new THREE.Vector3(anchorX, 2.75, 0);
        const strapMat = new THREE.MeshStandardMaterial({
            color: 0x0b1220,
            roughness: 0.72,
            metalness: 0.05,
            side: THREE.DoubleSide
        });

        Promise.all([loadTex(frontImage), loadTex(backImage), loadTex(strapImage)]).then(
            ([frontTex, backTex, strapTex]) => {
                if (disposed) return;
                if (frontTex) {
                    frontMat.map = frontTex;
                    frontMat.needsUpdate = true;
                }
                if (backTex) {
                    backMat.map = backTex;
                    backMat.needsUpdate = true;
                }
                if (strapTex) {
                    strapTex.wrapS = THREE.RepeatWrapping;
                    strapTex.wrapT = THREE.RepeatWrapping;
                    strapTex.repeat.set(1, 3);
                    strapMat.map = strapTex;
                    strapMat.color.setHex(0xffffff);
                    strapMat.needsUpdate = true;
                }
            }
        );

        function updateStrap(pivotPos) {
            const mid = new THREE.Vector3().lerpVectors(anchorPos, pivotPos, 0.5);
            mid.z += 0.08;
            mid.x += (pivotPos.x - anchorPos.x) * 0.12;
            const curve = new THREE.CatmullRomCurve3([anchorPos, mid, pivotPos]);
            const geo = new THREE.TubeGeometry(curve, 18, 0.115, 6, false);
            geo.scale(1, 1, 0.22);
            if (strapMesh) {
                strapMesh.geometry.dispose();
                strapMesh.geometry = geo;
            } else {
                strapMesh = new THREE.Mesh(geo, strapMat);
                scene.add(strapMesh);
            }
        }

        // Spring pendulum & drag physics state
        let posX = anchorX;
        let posY = intro ? 2.1 : 1.05;
        let velX = intro ? 0.032 : 0;
        let velY = 0;
        let rotZ = 0;
        let flipAngle = 0;
        let targetFlipAngle = 0;

        let dragging = false;
        let dragStartX = 0;
        let dragStartY = 0;
        let movedDist = 0;
        let dragTargetX = anchorX;
        let dragTargetY = 1.05;

        flipTriggerRef.current = () => {
            targetFlipAngle += Math.PI;
        };

        function clientToWorld(clientX, clientY) {
            const rect = container.getBoundingClientRect();
            const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
            const ny = -(((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
            return { x: nx * 2.2, y: ny * 2.2 + 0.15 };
        }

        function onPointerDown(e) {
            if (!interactive || e.target.closest('.lanyard-flip-btn')) return;
            dragging = true;
            setIsDragging(true);
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            movedDist = 0;
            const w = clientToWorld(e.clientX, e.clientY);
            dragTargetX = THREE.MathUtils.clamp(w.x, -1.65, 1.65);
            dragTargetY = THREE.MathUtils.clamp(w.y + 1.25, 0.25, 1.75);
        }

        function onPointerMove(e) {
            if (!dragging) return;
            movedDist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
            const w = clientToWorld(e.clientX, e.clientY);
            dragTargetX = THREE.MathUtils.clamp(w.x, -1.75, 1.75);
            dragTargetY = THREE.MathUtils.clamp(w.y + 1.25, 0.2, 1.8);
        }

        function onPointerUp() {
            if (!dragging) return;
            dragging = false;
            setIsDragging(false);
            if (movedDist < 8) {
                targetFlipAngle += Math.PI;
            }
        }

        container.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerup', onPointerUp);

        function handleResize() {
            if (disposed || !container) return;
            const w = Math.max(1, container.clientWidth);
            const h = Math.max(1, container.clientHeight);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        }

        if ('ResizeObserver' in window) {
            resizeObserver = new ResizeObserver(handleResize);
            resizeObserver.observe(container);
        } else {
            window.addEventListener('resize', handleResize);
        }

        let inView = true;
        const startTime = performance.now() * 0.001;

        function animate(nowMs) {
            if (disposed) return;
            const t = nowMs * 0.001 - startTime;
            const restX = anchorX + (reducedMotion ? 0 : Math.sin(t * 1.15) * 0.06 * breeze);
            const restY = 1.05;

            if (dragging) {
                const prevX = posX;
                const prevY = posY;
                posX += (dragTargetX - posX) * 0.28;
                posY += (dragTargetY - posY) * 0.28;
                velX = (posX - prevX) * (0.75 + elasticity * 0.25);
                velY = (posY - prevY) * (0.75 + elasticity * 0.25);
            } else {
                const k = 0.055 * gravity;
                const damp = 0.88 + (1 - damping) * 0.06;
                velX = (velX + (restX - posX) * k) * damp;
                velY = (velY + (restY - posY) * k) * damp;
                posX += velX;
                posY += velY;
            }

            const targetRotZ = THREE.MathUtils.clamp(-velX * 1.65 - (posX - anchorX) * 0.14, -0.45, 0.45);
            rotZ += (targetRotZ - rotZ) * 0.18;
            flipAngle += (targetFlipAngle - flipAngle) * 0.14;

            cardAssembly.position.set(posX, posY, 0);
            cardAssembly.rotation.set(
                reducedMotion ? 0 : Math.sin(t * 0.9) * 0.04 * breeze,
                flipAngle + (reducedMotion ? 0 : Math.cos(t * 0.7) * 0.06 * breeze),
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

        function startLoop() {
            if (reducedMotion) {
                animate(performance.now());
                return;
            }
            if (rafId === null && inView && !document.hidden) {
                rafId = requestAnimationFrame(animate);
            }
        }

        if ('IntersectionObserver' in window) {
            intersectionObserver = new IntersectionObserver(
                (entries) => {
                    inView = entries[0] ? entries[0].isIntersecting : true;
                    if (inView) startLoop();
                    else if (rafId !== null) {
                        cancelAnimationFrame(rafId);
                        rafId = null;
                    }
                },
                { threshold: 0.05 }
            );
            intersectionObserver.observe(container);
        }

        const onVisibility = () => {
            if (document.hidden && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            } else if (!document.hidden && inView) {
                startLoop();
            }
        };
        document.addEventListener('visibilitychange', onVisibility);

        startLoop();

        return () => {
            disposed = true;
            if (rafId !== null) cancelAnimationFrame(rafId);
            container.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            document.removeEventListener('visibilitychange', onVisibility);
            if (resizeObserver) resizeObserver.disconnect();
            else window.removeEventListener('resize', handleResize);
            if (intersectionObserver) intersectionObserver.disconnect();
            if (strapMesh) strapMesh.geometry.dispose();
            bodyGeo.dispose();
            faceGeo.dispose();
            renderer.dispose();
            if (renderer.domElement && renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [frontImage, backImage, strapImage, orientation, finish, metal, interactive, intro, gravity, damping, elasticity, breeze, size, anchor]);

    if (webglFailed) {
        return React.createElement(
            'div',
            { className: 'about-lanyard flex items-center justify-center p-6' },
            React.createElement('img', {
                src: frontImage,
                alt: 'Navari Yashwanth Reddy ID Card',
                className: 'max-h-full rounded-2xl shadow-xl object-contain'
            })
        );
    }

    return React.createElement(
        'div',
        {
            ref: mountRef,
            className: `about-lanyard${isDragging ? ' is-dragging' : ''}`,
            'aria-label': 'Interactive 3D ID Card for Navari Yashwanth Reddy'
        },
        React.createElement(
            'div',
            { className: 'lanyard-hint' },
            React.createElement('span', null, 'Drag to swing · Click to flip'),
            React.createElement(
                'button',
                {
                    type: 'button',
                    className: 'lanyard-flip-btn',
                    'aria-label': 'Flip 3D ID Card',
                    onClick: (e) => {
                        e.stopPropagation();
                        if (typeof flipTriggerRef.current === 'function') {
                            flipTriggerRef.current();
                        }
                    }
                },
                'Flip'
            )
        )
    );
}
